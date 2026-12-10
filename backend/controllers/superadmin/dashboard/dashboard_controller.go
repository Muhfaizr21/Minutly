package dashboard

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"minutly-backend/config"
	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type DashboardController struct {
	repo *saModel.PostgresOpsModel
}

func NewDashboardController(repo *saModel.PostgresOpsModel) *DashboardController {
	return &DashboardController{repo: repo}
}

func (c *DashboardController) HandleOverview(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	period := strings.TrimSpace(r.URL.Query().Get("period"))
	if period == "" {
		period = "Bulanan"
	}
	data, err := c.repo.GetDashboardOverview(period)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat metrik dasbor dari PostgreSQL")
		return
	}
	views.OK(w, "Metrik dasbor Superadmin dimuat", data)
}

func (c *DashboardController) HandleResolveQuotaRequest(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		RequestID string `json:"requestId"`
		Action    string `json:"action"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.RequestID) == "" {
		views.Fail(w, http.StatusBadRequest, "requestId dan action (approve/reject) wajib diisi")
		return
	}
	if err := c.repo.ResolveQuotaRequest(req.RequestID, req.Action, claims.UserID); err != nil {
		if errors.Is(err, saModel.ErrQuotaRequestNotFound) {
			views.Fail(w, http.StatusNotFound, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal memproses permintaan kuota")
		return
	}
	views.OK(w, "Permintaan kuota diproses dan disinkronkan ke workspace", nil)
}
