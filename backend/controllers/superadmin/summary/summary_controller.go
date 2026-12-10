package summary

import (
	"net/http"

	"minutly-backend/config"
	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type SummaryController struct {
	repo *saModel.PostgresOpsModel
}

func NewSummaryController(repo *saModel.PostgresOpsModel) *SummaryController {
	return &SummaryController{repo: repo}
}

func (c *SummaryController) HandleSummary(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	data, err := c.repo.GetSummary(claims.UserID)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat ringkasan Superadmin")
		return
	}
	views.OK(w, "Ringkasan Superadmin dimuat", data)
}
