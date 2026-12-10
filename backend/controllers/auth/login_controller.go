package auth

import (
	"encoding/json"
	"errors"
	"net/http"
	"net/mail"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"

	"minutly-backend/config"
	authModel "minutly-backend/models/auth"
	"minutly-backend/views"
	authView "minutly-backend/views/auth"
)

const sessionTokenTTL = 24 * time.Hour

type loginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

// LoginController handles user and superadmin authentication (SRP & DIP).
type LoginController struct {
	repo   authModel.AuthRepository
	tokens config.TokenService
}

func NewLoginController(repo authModel.AuthRepository, tokens config.TokenService) *LoginController {
	return &LoginController{
		repo:   repo,
		tokens: tokens,
	}
}

func (c *LoginController) HandleLogin(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	var req loginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		views.Fail(w, http.StatusBadRequest, "Payload JSON tidak valid")
		return
	}

	email := strings.TrimSpace(req.Email)
	if _, err := mail.ParseAddress(email); err != nil {
		views.Fail(w, http.StatusBadRequest, "Format email tidak valid")
		return
	}
	if len(req.Password) < 8 {
		views.Fail(w, http.StatusBadRequest, "Password minimal 8 karakter")
		return
	}

	user, err := c.repo.FindByEmail(email)
	if err != nil {
		if errors.Is(err, authModel.ErrUserNotFound) {
			views.Fail(w, http.StatusUnauthorized, "Email atau password salah")
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal memverifikasi akun di database")
		return
	}

	if !user.IsActive {
		views.Fail(w, http.StatusForbidden, "Akun Anda dinonaktifkan oleh administrator")
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
		views.Fail(w, http.StatusUnauthorized, "Email atau password salah")
		return
	}

	clientIP := strings.Split(r.RemoteAddr, ":")[0]
	if fwd := strings.TrimSpace(r.Header.Get("X-Forwarded-For")); fwd != "" {
		clientIP = strings.TrimSpace(strings.Split(fwd, ",")[0])
	}
	c.repo.UpdateLastLoginIP(user.ID, clientIP)

	token, err := c.tokens.Sign(user.ID, user.WorkspaceID, user.Email, user.Role, sessionTokenTTL)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal membuat sesi autentikasi")
		return
	}

	views.OK(w, "Login berhasil", authView.PresentSession(user, token))
}

func (c *LoginController) HandleMe(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	authHeader := strings.TrimSpace(r.Header.Get("Authorization"))
	if !strings.HasPrefix(authHeader, "Bearer ") {
		views.Fail(w, http.StatusUnauthorized, "Header Authorization Bearer wajib disertakan")
		return
	}

	token := strings.TrimSpace(strings.TrimPrefix(authHeader, "Bearer "))
	claims, err := c.tokens.Verify(token)
	if err != nil {
		views.Fail(w, http.StatusUnauthorized, err.Error())
		return
	}

	user, err := c.repo.FindByID(claims.UserID)
	if err != nil {
		views.Fail(w, http.StatusUnauthorized, "Akun sesi tidak ditemukan")
		return
	}
	if !user.IsActive {
		views.Fail(w, http.StatusForbidden, "Akun sesi dinonaktifkan")
		return
	}

	views.OK(w, "Sesi aktif valid", map[string]interface{}{
		"user":          authView.PresentUser(user),
		"readOnly":      claims.ReadOnly,
		"impersonating": claims.Impersonating,
		"workspaceId":   claims.WorkspaceID,
	})
}
