package aicost

import (
	"net/http"

	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type AiCostController struct {
	repo *saModel.PostgresOpsModel
}

func NewAiCostController(repo *saModel.PostgresOpsModel) *AiCostController {
	return &AiCostController{repo: repo}
}

func (c *AiCostController) HandleList(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	rows, err := c.repo.GetAiCostRows()
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat rincian biaya AI dari PostgreSQL")
		return
	}
	views.OK(w, "Data biaya AI dimuat", rows)
}
