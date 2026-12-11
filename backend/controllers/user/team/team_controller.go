package team

import (
	"encoding/json"
	"errors"
	"net/http"
	"net/mail"
	"strings"

	"golang.org/x/crypto/bcrypt"

	"minutly-backend/config"
	userModel "minutly-backend/models/user"
	"minutly-backend/views"
)

// TeamController manages workspace member invitations, role changes, and deactivation.
type TeamController struct {
	repo  *userModel.PostgresUserModel
	cache config.RuntimeCache
}

func NewTeamController(repo *userModel.PostgresUserModel) *TeamController {
	return &TeamController{repo: repo, cache: config.NewNoopRuntimeCache()}
}

func (c *TeamController) SetCache(cache config.RuntimeCache) {
	if cache != nil {
		c.cache = cache
	}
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
		Title string `json:"title"`
		Role  string `json:"role"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.Name) == "" {
		views.Fail(w, http.StatusBadRequest, "Nama dan email anggota wajib diisi")
		return
	}
	if _, err := mail.ParseAddress(strings.TrimSpace(req.Email)); err != nil {
		views.Fail(w, http.StatusBadRequest, "Format email tidak valid")
		return
	}

	hashBytes, err := bcrypt.GenerateFromPassword([]byte("Minutly123!"), bcrypt.DefaultCost)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal membuat kredensial anggota")
		return
	}

	if err := c.repo.InviteTeamMember(
		claims.WorkspaceID,
		claims.UserID,
		strings.TrimSpace(req.Name),
		strings.TrimSpace(req.Email),
		strings.TrimSpace(req.Title),
		req.Role,
		string(hashBytes),
	); err != nil {
		if errors.Is(err, userModel.ErrForbiddenAction) {
			views.Fail(w, http.StatusForbidden, err.Error())
			return
		}
		if strings.Contains(strings.ToLower(err.Error()), "unique") {
			views.Fail(w, http.StatusConflict, "Email sudah terdaftar di sistem")
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal mengundang anggota tim")
		return
	}

	views.Created(w, "Anggota tim ditambahkan (password awal: Minutly123!)", nil)
}

func (c *TeamController) HandleUpdateRole(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		MemberID string `json:"memberId"`
		Role     string `json:"role"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.MemberID) == "" {
		views.Fail(w, http.StatusBadRequest, "memberId dan role wajib diisi")
		return
	}
	if err := c.repo.UpdateMemberRole(claims.WorkspaceID, claims.UserID, req.MemberID, req.Role); err != nil {
		if errors.Is(err, userModel.ErrForbiddenAction) {
			views.Fail(w, http.StatusForbidden, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal memperbarui role anggota")
		return
	}
	views.OK(w, "Role anggota diperbarui", nil)
}

func (c *TeamController) HandleRemove(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		MemberID string `json:"memberId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.MemberID) == "" {
		views.Fail(w, http.StatusBadRequest, "memberId wajib diisi")
		return
	}
	if err := c.repo.RemoveTeamMember(claims.WorkspaceID, claims.UserID, req.MemberID); err != nil {
		if errors.Is(err, userModel.ErrForbiddenAction) {
			views.Fail(w, http.StatusForbidden, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal menonaktifkan anggota")
		return
	}
	c.cache.InvalidateUser(r.Context(), req.MemberID)
	views.OK(w, "Anggota dihapus dari workspace", nil)
}
