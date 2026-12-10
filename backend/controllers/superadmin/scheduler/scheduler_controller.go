package scheduler

import (
	"encoding/json"
	"net/http"
	"strings"

	"minutly-backend/config"
	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type SchedulerController struct {
	repo *saModel.PostgresOpsModel
}

func NewSchedulerController(repo *saModel.PostgresOpsModel) *SchedulerController {
	return &SchedulerController{repo: repo}
}

func (c *SchedulerController) HandleOverview(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	data, err := c.repo.GetSchedulerOverview()
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat data penjadwal cron")
		return
	}
	views.OK(w, "Data penjadwal cron dimuat", data)
}

func (c *SchedulerController) HandleToggle(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		CronID string `json:"cronId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.CronID) == "" {
		views.Fail(w, http.StatusBadRequest, "cronId wajib diisi")
		return
	}
	if err := c.repo.ToggleCronPause(req.CronID, claims.UserID); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mengubah status cron")
		return
	}
	views.OK(w, "Status cron diperbarui", nil)
}

func (c *SchedulerController) HandleRun(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		CronID string `json:"cronId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.CronID) == "" {
		views.Fail(w, http.StatusBadRequest, "cronId wajib diisi")
		return
	}
	msg, err := c.repo.RunCronNow(req.CronID, claims.UserID)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mengeksekusi cron")
		return
	}
	views.OK(w, msg, map[string]string{"message": msg})
}
