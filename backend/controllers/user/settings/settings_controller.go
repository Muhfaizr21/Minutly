package settings

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"minutly-backend/config"
	userModel "minutly-backend/models/user"
	"minutly-backend/views"
)

// SettingsController manages workspace settings, user passwords, and support ticket submission.
type SettingsController struct {
	repo *userModel.PostgresUserModel
}

func NewSettingsController(repo *userModel.PostgresUserModel) *SettingsController {
	return &SettingsController{repo: repo}
}

func (c *SettingsController) HandleUpdateProfile(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		FullName             string `json:"fullName"`
		JobTitle             string `json:"jobTitle"`
		WorkspaceName        string `json:"workspaceName"`
		DefaultLanguage      string `json:"defaultLanguage"`
		Timezone             string `json:"timezone"`
		DailyReminderEnabled bool   `json:"dailyReminderEnabled"`
		ReminderTime         string `json:"reminderTime"`
		AutoSyncOnComplete   bool   `json:"autoSyncOnComplete"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		views.Fail(w, http.StatusBadRequest, "Payload JSON tidak valid")
		return
	}
	if strings.TrimSpace(req.FullName) == "" || strings.TrimSpace(req.WorkspaceName) == "" {
		views.Fail(w, http.StatusBadRequest, "Nama lengkap dan nama workspace wajib diisi")
		return
	}

	if err := c.repo.UpdateProfileSettings(userModel.UpdateProfileSettingsInput{
		WorkspaceID:          claims.WorkspaceID,
		UserID:               claims.UserID,
		FullName:             strings.TrimSpace(req.FullName),
		JobTitle:             strings.TrimSpace(req.JobTitle),
		WorkspaceName:        strings.TrimSpace(req.WorkspaceName),
		DefaultLanguage:      req.DefaultLanguage,
		Timezone:             req.Timezone,
		DailyReminderEnabled: req.DailyReminderEnabled,
		ReminderTime:         req.ReminderTime,
		AutoSyncOnComplete:   req.AutoSyncOnComplete,
	}); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal menyimpan pengaturan workspace")
		return
	}

	views.OK(w, "Pengaturan profil & workspace tersimpan", nil)
}

func (c *SettingsController) HandleUpdatePassword(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		CurrentPassword string `json:"currentPassword"`
		NewPassword     string `json:"newPassword"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		views.Fail(w, http.StatusBadRequest, "Payload JSON tidak valid")
		return
	}
	if len(req.NewPassword) < 8 {
		views.Fail(w, http.StatusBadRequest, "Password baru minimal 8 karakter")
		return
	}

	if err := c.repo.UpdatePassword(claims.UserID, req.CurrentPassword, req.NewPassword); err != nil {
		if errors.Is(err, userModel.ErrInvalidPassword) {
			views.Fail(w, http.StatusBadRequest, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal memperbarui password")
		return
	}
	views.OK(w, "Password akun berhasil diperbarui", nil)
}

func (c *SettingsController) HandleCreateSupportTicket(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		Category string `json:"category"`
		Priority string `json:"priority"`
		Message  string `json:"message"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.Message) == "" {
		views.Fail(w, http.StatusBadRequest, "Kategori dan detail kendala wajib diisi")
		return
	}
	cat := strings.TrimSpace(req.Category)
	if cat == "" {
		cat = "Bug UI"
	}
	if err := c.repo.CreateSupportTicket(claims.WorkspaceID, claims.UserID, cat, req.Priority, strings.TrimSpace(req.Message)); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mengirim tiket dukungan")
		return
	}
	views.Created(w, "Tiket dukungan diteruskan ke tim Superadmin", nil)
}
