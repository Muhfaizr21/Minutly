package releases

import (
	"encoding/json"
	"net/http"
	"strings"

	"minutly-backend/config"
	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type ReleasesController struct {
	repo *saModel.PostgresOpsModel
}

func NewReleasesController(repo *saModel.PostgresOpsModel) *ReleasesController {
	return &ReleasesController{repo: repo}
}

func (c *ReleasesController) HandleOverview(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	data, err := c.repo.GetReleasesOverview()
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat feature flags & pengumuman")
		return
	}
	views.OK(w, "Feature flags & pengumuman dimuat", data)
}

func (c *ReleasesController) HandleToggleFlag(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		FlagID string `json:"flagId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.FlagID) == "" {
		views.Fail(w, http.StatusBadRequest, "flagId wajib diisi")
		return
	}
	if err := c.repo.ToggleFeatureFlag(req.FlagID, claims.UserID); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mengubah feature flag")
		return
	}
	views.OK(w, "Feature flag diperbarui dan tersinkron ke workspace User", nil)
}

func (c *ReleasesController) HandleCreateAnnouncement(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		Title      string `json:"title"`
		Message    string `json:"message"`
		AlertType  string `json:"alertType"`
		TargetRole string `json:"targetRole"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.Title) == "" || strings.TrimSpace(req.Message) == "" {
		views.Fail(w, http.StatusBadRequest, "title dan message pengumuman wajib diisi")
		return
	}
	if req.AlertType == "" {
		req.AlertType = "Info"
	}
	if req.TargetRole == "" {
		req.TargetRole = "Semua Pengguna"
	}
	if err := c.repo.CreateAnnouncement(strings.TrimSpace(req.Title), strings.TrimSpace(req.Message), req.AlertType, req.TargetRole, claims.UserID); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal menerbitkan pengumuman")
		return
	}
	views.Created(w, "Pengumuman diterbitkan dan langsung tampil di dasbor User", nil)
}

func (c *ReleasesController) HandleToggleAnnouncement(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		AnnouncementID string `json:"announcementId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.AnnouncementID) == "" {
		views.Fail(w, http.StatusBadRequest, "announcementId wajib diisi")
		return
	}
	if err := c.repo.ToggleAnnouncement(req.AnnouncementID, claims.UserID); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mengubah status pengumuman")
		return
	}
	views.OK(w, "Status banner pengumuman diperbarui", nil)
}
