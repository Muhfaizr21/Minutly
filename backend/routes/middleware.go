package routes

import (
	"database/sql"
	"net"
	"net/http"
	"strings"

	"minutly-backend/config"
	"minutly-backend/views"
)

const maxRequestBodyBytes int64 = 2 << 20 // 2 MB

// ExtractClientIP extracts the caller IP address for security audit logging.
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

// RequireSuperadmin enforces valid Bearer JWT with active superadmin role (non-impersonating).
func RequireSuperadmin(db *sql.DB, tokens config.TokenService, next http.HandlerFunc) http.HandlerFunc {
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

		var isActive bool
		err := db.QueryRow(`SELECT is_active FROM users WHERE id::text = $1 LIMIT 1`, claims.UserID).Scan(&isActive)
		if err != nil || !isActive {
			views.Fail(w, http.StatusForbidden, "Akun Superadmin tidak aktif atau tidak ditemukan")
			return
		}

		ctx := config.ContextWithClaims(r.Context(), claims)
		next(w, r.WithContext(ctx))
	}
}

// RequireUserWorkspace enforces tenant isolation, active workspace status, maintenance mode, and read-only impersonation.
func RequireUserWorkspace(db *sql.DB, tokens config.TokenService, next http.HandlerFunc) http.HandlerFunc {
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

		// Verifikasi user aktif (kecuali sedang sesi impersonasi read-only)
		if !claims.Impersonating {
			var userActive bool
			err := db.QueryRow(`SELECT is_active FROM users WHERE id::text = $1 LIMIT 1`, claims.UserID).Scan(&userActive)
			if err != nil || !userActive {
				views.Fail(w, http.StatusForbidden, "Akun pengguna tidak aktif")
				return
			}
		}

		// Verifikasi workspace aktif (belum di-suspend oleh Superadmin)
		var wsStatus string
		if err := db.QueryRow(`SELECT status FROM workspaces WHERE id::text = $1 LIMIT 1`, claims.WorkspaceID).Scan(&wsStatus); err != nil {
			views.Fail(w, http.StatusNotFound, "Workspace tidak ditemukan")
			return
		}
		if wsStatus != "active" && !claims.Impersonating {
			views.Fail(w, http.StatusForbidden, "WORKSPACE_SUSPENDED: Workspace Anda sedang ditangguhkan oleh Superadmin.")
			return
		}

		// Jika sedang Impersonasi Read-Only, blokir seluruh mutasi (non-GET)
		if (claims.ReadOnly || claims.Impersonating) && r.Method != http.MethodGet {
			views.Fail(w, http.StatusForbidden, "Sesi Impersonasi Read-Only tidak mengizinkan perubahan data")
			return
		}

		// Hormati Mode Pemeliharaan global untuk aksi tulis User
		if r.Method != http.MethodGet {
			var maintVal string
			_ = db.QueryRow(`SELECT setting_value FROM system_settings WHERE setting_key = 'maintenance_mode'`).Scan(&maintVal)
			if strings.EqualFold(maintVal, "true") {
				views.Fail(w, http.StatusServiceUnavailable, "Sistem sedang dalam Mode Pemeliharaan oleh Superadmin. Perubahan data ditunda sementara.")
				return
			}
		}

		ctx := config.ContextWithClaims(r.Context(), claims)
		next(w, r.WithContext(ctx))
	}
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
