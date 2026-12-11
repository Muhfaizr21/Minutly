package routes

import (
	"context"
	"database/sql"
	"log"
	"net"
	"net/http"
	"strconv"
	"strings"
	"time"

	"minutly-backend/config"
	"minutly-backend/views"
)

const (
	maxRequestBodyBytes  int64 = 2 << 20 // 2 MB
	userCacheTTL               = 30 * time.Second
	workspaceCacheTTL          = 30 * time.Second
	settingCacheTTL            = 15 * time.Second
	rateLimitWindow            = 1 * time.Minute
)

// ExtractClientIP extracts the caller IP address for rate limiting and security audit logging.
func ExtractClientIP(r *http.Request) string {
	if fwd := strings.TrimSpace(r.Header.Get("X-Forwarded-For")); fwd != "" {
		parts := strings.Split(fwd, ",")
		if len(parts) > 0 && strings.TrimSpace(parts[0]) != "" {
			return strings.TrimSpace(parts[0])
		}
	}
	host, _, err := net.SplitHostPort(strings.TrimSpace(r.RemoteAddr))
	if err == nil && host != "" {
		return host
	}
	if strings.TrimSpace(r.RemoteAddr) != "" {
		return strings.TrimSpace(r.RemoteAddr)
	}
	return "127.0.0.1"
}

// RateLimitMiddleware enforces Redis-backed fixed-window rate limits and emits standard headers.
func RateLimitMiddleware(cache config.RuntimeCache, bucket string, limitPerMin int, next http.HandlerFunc) http.HandlerFunc {
	if cache == nil || limitPerMin <= 0 {
		return next
	}
	return func(w http.ResponseWriter, r *http.Request) {
		identity := ExtractClientIP(r)
		if authHeader := strings.TrimSpace(r.Header.Get("Authorization")); strings.HasPrefix(authHeader, "Bearer ") {
			tokenTail := strings.TrimSpace(strings.TrimPrefix(authHeader, "Bearer "))
			if len(tokenTail) > 24 {
				identity = identity + ":" + tokenTail[len(tokenTail)-24:]
			}
		}

		decision := cache.AllowRateLimit(r.Context(), bucket, identity, limitPerMin, rateLimitWindow)
		if decision.RedisEnforced {
			w.Header().Set("X-RateLimit-Limit", strconv.Itoa(decision.Limit))
			w.Header().Set("X-RateLimit-Remaining", strconv.Itoa(decision.Remaining))
			w.Header().Set("X-RateLimit-Reset", strconv.Itoa(decision.ResetSeconds))
		}

		if !decision.Allowed {
			w.Header().Set("Retry-After", strconv.Itoa(decision.ResetSeconds))
			views.Fail(w, http.StatusTooManyRequests, "Terlalu banyak permintaan. Silakan coba lagi dalam beberapa detik.")
			return
		}

		next(w, r)
	}
}

// RequireSuperadmin enforces valid Bearer JWT with active superadmin role (non-impersonating), backed by Redis cache.
func RequireSuperadmin(db *sql.DB, tokens config.TokenService, cache config.RuntimeCache, next http.HandlerFunc) http.HandlerFunc {
	if cache == nil {
		cache = config.NewNoopRuntimeCache()
	}
	return func(w http.ResponseWriter, r *http.Request) {
		r.Body = http.MaxBytesReader(w, r.Body, maxRequestBodyBytes)

		claims, ok := extractAndVerifyBearer(w, r, tokens)
		if !ok {
			return
		}

		if claims.Role != "superadmin" || claims.Impersonating {
			views.Fail(w, http.StatusForbidden, "Akses ditolak: area khusus Superadmin")
			return
		}

		isActive, okActive := resolveUserActive(r.Context(), db, cache, claims.UserID)
		if !okActive || !isActive {
			views.Fail(w, http.StatusForbidden, "Akun Superadmin tidak aktif atau tidak ditemukan")
			return
		}

		ctx := config.ContextWithClaims(r.Context(), claims)
		next(w, r.WithContext(ctx))
	}
}

// RequireUserWorkspace enforces tenant isolation, active workspace status, maintenance mode, and read-only impersonation, backed by Redis cache.
func RequireUserWorkspace(db *sql.DB, tokens config.TokenService, cache config.RuntimeCache, next http.HandlerFunc) http.HandlerFunc {
	if cache == nil {
		cache = config.NewNoopRuntimeCache()
	}
	return func(w http.ResponseWriter, r *http.Request) {
		r.Body = http.MaxBytesReader(w, r.Body, maxRequestBodyBytes)

		claims, ok := extractAndVerifyBearer(w, r, tokens)
		if !ok {
			return
		}

		if claims.Role == "superadmin" && !claims.Impersonating {
			views.Fail(w, http.StatusForbidden, "Ruang terpisah: Superadmin harus memulai sesi Impersonasi Read-Only untuk membuka workspace User")
			return
		}
		if claims.Role != "admin" && claims.Role != "member" && !claims.Impersonating {
			views.Fail(w, http.StatusForbidden, "Peran akun tidak valid untuk ruang User")
			return
		}

		if !claims.Impersonating {
			userActive, found := resolveUserActive(r.Context(), db, cache, claims.UserID)
			if !found || !userActive {
				views.Fail(w, http.StatusForbidden, "Akun pengguna tidak aktif")
				return
			}
		}

		wsStatus, foundWS := resolveWorkspaceStatus(r.Context(), db, cache, claims.WorkspaceID)
		if !foundWS {
			views.Fail(w, http.StatusNotFound, "Workspace tidak ditemukan")
			return
		}
		if wsStatus != "active" && !claims.Impersonating {
			views.Fail(w, http.StatusForbidden, "WORKSPACE_SUSPENDED: Workspace Anda sedang ditangguhkan oleh Superadmin.")
			return
		}

		if (claims.ReadOnly || claims.Impersonating) && r.Method != http.MethodGet {
			views.Fail(w, http.StatusForbidden, "Sesi Impersonasi Read-Only tidak mengizinkan perubahan data")
			return
		}

		if r.Method != http.MethodGet {
			maintVal := resolveMaintenanceMode(r.Context(), db, cache)
			if strings.EqualFold(maintVal, "true") {
				views.Fail(w, http.StatusServiceUnavailable, "Sistem sedang dalam Mode Pemeliharaan oleh Superadmin. Perubahan data ditunda sementara.")
				return
			}
		}

		ctx := config.ContextWithClaims(r.Context(), claims)
		next(w, r.WithContext(ctx))
	}
}

func resolveUserActive(ctx context.Context, db *sql.DB, cache config.RuntimeCache, userID string) (bool, bool) {
	if !isUUIDString(userID) {
		return false, false
	}
	if cached, hit := cache.GetUserActive(ctx, userID); hit {
		return cached, true
	}
	var isActive bool
	if err := db.QueryRow(`SELECT is_active FROM users WHERE id = $1::uuid LIMIT 1`, userID).Scan(&isActive); err != nil {
		if err != sql.ErrNoRows {
			log.Printf("[resolveUserActive] user=%s err=%v", userID, err)
		}
		return false, false
	}
	cache.SetUserActive(ctx, userID, isActive, userCacheTTL)
	return isActive, true
}

func resolveWorkspaceStatus(ctx context.Context, db *sql.DB, cache config.RuntimeCache, workspaceID string) (string, bool) {
	if !isUUIDString(workspaceID) {
		return "", false
	}
	if cached, hit := cache.GetWorkspaceStatus(ctx, workspaceID); hit {
		return cached, true
	}
	var wsStatus string
	if err := db.QueryRow(`SELECT status FROM workspaces WHERE id = $1::uuid LIMIT 1`, workspaceID).Scan(&wsStatus); err != nil {
		return "", false
	}
	cache.SetWorkspaceStatus(ctx, workspaceID, wsStatus, workspaceCacheTTL)
	return wsStatus, true
}

func isUUIDString(raw string) bool {
	if len(raw) != 36 {
		return false
	}
	for i := 0; i < 36; i++ {
		c := raw[i]
		if i == 8 || i == 13 || i == 18 || i == 23 {
			if c != '-' {
				return false
			}
			continue
		}
		isHex := (c >= '0' && c <= '9') || (c >= 'a' && c <= 'f') || (c >= 'A' && c <= 'F')
		if !isHex {
			return false
		}
	}
	return true
}

func resolveMaintenanceMode(ctx context.Context, db *sql.DB, cache config.RuntimeCache) string {
	if cached, hit := cache.GetSetting(ctx, "maintenance_mode"); hit {
		return cached
	}
	var maintVal string
	_ = db.QueryRow(`SELECT setting_value FROM system_settings WHERE setting_key = 'maintenance_mode'`).Scan(&maintVal)
	cache.SetSetting(ctx, "maintenance_mode", maintVal, settingCacheTTL)
	return maintVal
}

func extractAndVerifyBearer(w http.ResponseWriter, r *http.Request, tokens config.TokenService) (config.TokenClaims, bool) {
	authHeader := strings.TrimSpace(r.Header.Get("Authorization"))
	if !strings.HasPrefix(authHeader, "Bearer ") {
		views.Fail(w, http.StatusUnauthorized, "Header Authorization Bearer wajib disertakan")
		return config.TokenClaims{}, false
	}

	rawToken := strings.TrimSpace(strings.TrimPrefix(authHeader, "Bearer "))
	if rawToken == "" {
		views.Fail(w, http.StatusUnauthorized, "Token autentikasi kosong")
		return config.TokenClaims{}, false
	}

	claims, err := tokens.Verify(rawToken)
	if err != nil {
		views.Fail(w, http.StatusUnauthorized, err.Error())
		return config.TokenClaims{}, false
	}
	return claims, true
}
