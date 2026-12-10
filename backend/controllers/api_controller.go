package controllers

import (
	"net/http"

	"minutly-backend/models"
	"minutly-backend/views"
)

// APIController handles general health and workspace summary endpoints (SRP).
type APIController struct {
	model *models.WorkspaceModel
}

func NewAPIController(model *models.WorkspaceModel) *APIController {
	return &APIController{model: model}
}

func (c *APIController) Health(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	stats, err := c.model.CheckHealth()
	if err != nil {
		views.Fail(w, http.StatusServiceUnavailable, "Koneksi PostgreSQL bermasalah: "+err.Error())
		return
	}

	views.OK(w, "Minutly Golang MVC API & PostgreSQL terhubung", stats)
}

func (c *APIController) WorkspaceSummary(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	summary, err := c.model.GetPrimaryWorkspace()
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mengambil data workspace dari PostgreSQL")
		return
	}

	views.OK(w, "Data workspace berhasil dimuat", summary)
}
