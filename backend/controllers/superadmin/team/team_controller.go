package team

import (
	"encoding/json"
	"net/http"
	"net/mail"
	"strings"

	"golang.org/x/crypto/bcrypt"

	"minutly-backend/config"
	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type TeamController struct {
	repo  *saModel.PostgresOpsModel
	cache config.RuntimeCache
}

func NewTeamController(repo *saModel.PostgresOpsModel) *TeamController {
	return &TeamController{repo: repo, cache: config.NewNoopRuntimeCache()}
}

func (c *TeamController) SetCache(cache config.RuntimeCache) {
	if cache != nil {
		c.cache = cache
	}
}

func (c *TeamController) HandleList(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	admins, err := c.repo.ListAdminTeam()
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat daftar operator internal")
		return
	}
	views.OK(w, "Daftar operator Superadmin dimuat", admins)
}

func (c *TeamController) HandleInvite(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		Name  string `json:"name"`
		Email string `json:"email"`
		Role  string `json:"role"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.Name) == "" {
		views.Fail(w, http.StatusBadRequest, "Nama dan email operator wajib diisi")
		return
	}
	if _, err := mail.ParseAddress(strings.TrimSpace(req.Email)); err != nil {
		views.Fail(w, http.StatusBadRequest, "Format email tidak valid")
		return
	}

	hashBytes, err := bcrypt.GenerateFromPassword([]byte("Minutly123!"), bcrypt.DefaultCost)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal membuat hash password")
		return
	}

	if err := c.repo.InviteInternalAdmin(strings.TrimSpace(req.Name), strings.TrimSpace(req.Email), req.Role, string(hashBytes), claims.UserID); err != nil {
		if strings.Contains(strings.ToLower(err.Error()), "unique") {
			views.Fail(w, http.StatusConflict, "Email operator sudah terdaftar")
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal mengundang operator internal")
		return
	}
	views.Created(w, "Operator internal baru ditambahkan (password awal: Minutly123!)", nil)
}

func (c *TeamController) HandleToggleStatus(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		UserID string `json:"userId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.UserID) == "" {
		views.Fail(w, http.StatusBadRequest, "userId wajib diisi")
		return
	}
	if err := c.repo.ToggleAdminStatus(req.UserID, claims.UserID); err != nil {
		views.Fail(w, http.StatusBadRequest, err.Error())
		return
	}
	c.cache.InvalidateUser(r.Context(), req.UserID)
	views.OK(w, "Status operator internal diperbarui", nil)
}
