package controllers

import (
	"net/http"
	"strings"

	"minutly-backend/config"
	"minutly-backend/models"
	"minutly-backend/views"
)

// APIController handles general health and workspace summary endpoints (SRP).
type APIController struct {
	model     *models.WorkspaceModel
	cache     config.RuntimeCache
	dbConnURL string
}

func NewAPIController(model *models.WorkspaceModel) *APIController {
	return &APIController{model: model, cache: config.NewNoopRuntimeCache()}
}

func (c *APIController) SetRuntimeInfo(cache config.RuntimeCache, dbConnURL string) {
	if cache != nil {
		c.cache = cache
	}
	c.dbConnURL = dbConnURL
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

	stats.RedisStatus = c.cache.StatusLabel(r.Context())
	if strings.Contains(c.dbConnURL, ":6432") {
		stats.DatabasePoolMode = "pgbouncer:transaction"
	} else {
		stats.DatabasePoolMode = "direct:postgres"
	}

	views.OK(w, "Minutly Golang MVC API, Redis & PostgreSQL Pool terhubung", stats)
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
