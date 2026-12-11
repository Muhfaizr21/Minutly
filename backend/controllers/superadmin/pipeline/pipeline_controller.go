package pipeline

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"minutly-backend/config"
	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type PipelineController struct {
	repo *saModel.PostgresOpsModel
}

func NewPipelineController(repo *saModel.PostgresOpsModel) *PipelineController {
	return &PipelineController{repo: repo}
}

func (c *PipelineController) HandleOverview(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	pg := views.ParsePagination(r, 20)
	data, err := c.repo.GetPipelineOverviewPaginated(pg.Filter, pg.Page, pg.Limit)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat antrean pipeline")
		return
	}
	views.OK(w, "Antrean pipeline dimuat", data)
}

func (c *PipelineController) HandleRetry(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		JobID string `json:"jobId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.JobID) == "" {
		views.Fail(w, http.StatusBadRequest, "jobId wajib diisi")
		return
	}
	if err := c.repo.RetryPipelineJob(req.JobID, claims.UserID); err != nil {
		if errors.Is(err, saModel.ErrJobNotFound) {
			views.Fail(w, http.StatusNotFound, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal menjalankan retry job")
		return
	}
	views.OK(w, "Job pipeline berhasil dijalankan ulang", nil)
}

func (c *PipelineController) HandleRetryAll(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	count, err := c.repo.RetryAllFailedJobs(claims.UserID)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal menjalankan retry massal")
		return
	}
	views.OK(w, "Semua job gagal berhasil dipicu ulang", map[string]int{"retriedCount": count})
}
