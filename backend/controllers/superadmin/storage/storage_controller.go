package storage

import (
	"encoding/json"
	"net/http"

	"minutly-backend/config"
	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type StorageController struct {
	repo *saModel.PostgresOpsModel
}

func NewStorageController(repo *saModel.PostgresOpsModel) *StorageController {
	return &StorageController{repo: repo}
}

func (c *StorageController) HandleOverview(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	data, err := c.repo.GetStorageOverview()
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat data penyimpanan & retensi")
		return
	}
	views.OK(w, "Data penyimpanan & retensi dimuat", data)
}

func (c *StorageController) HandlePurgeOrphans(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		WorkspaceID string `json:"workspaceId"`
	}
	_ = json.NewDecoder(r.Body).Decode(&req)

	purged, err := c.repo.PurgeOrphanStorage(req.WorkspaceID, claims.UserID)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal membersihkan file yatim")
		return
	}
	views.OK(w, "File yatim berhasil dibersihkan", map[string]int{"purgedCount": purged})
}

func (c *StorageController) HandleUpdateRetention(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		FreeDays int `json:"freeDays"`
		ProDays  int `json:"proDays"`
		TeamDays int `json:"teamDays"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || req.FreeDays < 1 || req.ProDays < 1 || req.TeamDays < 1 {
		views.Fail(w, http.StatusBadRequest, "freeDays, proDays, dan teamDays wajib bernilai minimal 1 hari")
		return
	}
	if err := c.repo.UpdateRetentionDays(req.FreeDays, req.ProDays, req.TeamDays, claims.UserID); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal menyimpan kebijakan retensi")
		return
	}
	views.OK(w, "Kebijakan retensi diperbarui dan tersinkron ke seluruh paket workspace", nil)
}
