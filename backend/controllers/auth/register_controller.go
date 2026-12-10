package auth

import (
	"encoding/json"
	"errors"
	"net/http"
	"net/mail"
	"strings"

	"golang.org/x/crypto/bcrypt"

	"minutly-backend/config"
	authModel "minutly-backend/models/auth"
	"minutly-backend/views"
	authView "minutly-backend/views/auth"
)

var disposableDomains = map[string]bool{
	"mailinator.com":    true,
	"tempmail.com":      true,
	"10minutemail.com":  true,
	"yopmail.com":       true,
	"guerrillamail.com": true,
	"trashmail.com":     true,
}

type registerRequest struct {
	FirstName     string `json:"firstName"`
	LastName      string `json:"lastName"`
	Email         string `json:"email"`
	Password      string `json:"password"`
	WorkspaceName string `json:"workspaceName,omitempty"`
}

// RegisterController handles new user registration and workspace provisioning (SRP & DIP).
type RegisterController struct {
	repo   authModel.AuthRepository
	tokens config.TokenService
}

func NewRegisterController(repo authModel.AuthRepository, tokens config.TokenService) *RegisterController {
	return &RegisterController{
		repo:   repo,
		tokens: tokens,
	}
}

func (c *RegisterController) HandleRegister(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	var req registerRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		views.Fail(w, http.StatusBadRequest, "Payload JSON tidak valid")
		return
	}

	firstName := strings.TrimSpace(req.FirstName)
	lastName := strings.TrimSpace(req.LastName)
	email := strings.TrimSpace(req.Email)
	fullName := strings.TrimSpace(firstName + " " + lastName)

	if len(firstName) < 2 || len(lastName) < 1 {
		views.Fail(w, http.StatusBadRequest, "Nama depan dan nama belakang wajib diisi")
		return
	}
	parsedMail, err := mail.ParseAddress(email)
	if err != nil {
		views.Fail(w, http.StatusBadRequest, "Format email tidak valid")
		return
	}
	if len(req.Password) < 8 {
		views.Fail(w, http.StatusBadRequest, "Password minimal 8 karakter")
		return
	}

	clientIP := strings.Split(r.RemoteAddr, ":")[0]
	if fwd := strings.TrimSpace(r.Header.Get("X-Forwarded-For")); fwd != "" {
		clientIP = strings.TrimSpace(strings.Split(fwd, ",")[0])
	}

	parts := strings.Split(strings.ToLower(parsedMail.Address), "@")
	if len(parts) == 2 && disposableDomains[parts[1]] && c.repo.IsDisposableBlockingEnabled() {
		c.repo.RecordBlockedAttempt(clientIP, "Percobaan registrasi domain disposable: "+parts[1])
		views.Fail(w, http.StatusBadRequest, authModel.ErrDisposableBlocked.Error())
		return
	}

	hashBytes, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mengenkripsi password")
		return
	}

	workspaceName := strings.TrimSpace(req.WorkspaceName)
	if workspaceName == "" {
		workspaceName = firstName + " Workspace"
	}

	user, err := c.repo.CreateWorkspaceAndUser(authModel.RegisterUserInput{
		FullName:      fullName,
		Email:         email,
		PasswordHash:  string(hashBytes),
		WorkspaceName: workspaceName,
		ClientIP:      clientIP,
	})
	if err != nil {
		if errors.Is(err, authModel.ErrEmailAlreadyInUse) {
			views.Fail(w, http.StatusConflict, "Email sudah terdaftar. Silakan masuk dengan akun Anda.")
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal mendaftarkan akun ke database")
		return
	}

	token, err := c.tokens.Sign(user.ID, user.WorkspaceID, user.Email, user.Role, sessionTokenTTL)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Akun dibuat, namun gagal membuat token sesi")
		return
	}

	views.Created(w, "Registrasi berhasil", authView.PresentSession(user, token))
}
