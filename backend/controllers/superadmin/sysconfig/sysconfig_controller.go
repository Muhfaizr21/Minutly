package sysconfig

import (
	"encoding/json"
	"net/http"

	"minutly-backend/config"
	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type SysConfigController struct {
	repo  *saModel.PostgresOpsModel
	cache config.RuntimeCache
}

func NewSysConfigController(repo *saModel.PostgresOpsModel) *SysConfigController {
	return &SysConfigController{repo: repo, cache: config.NewNoopRuntimeCache()}
}

func (c *SysConfigController) SetCache(cache config.RuntimeCache) {
	if cache != nil {
		c.cache = cache
	}
}

func (c *SysConfigController) HandleGet(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	data, err := c.repo.GetSystemConfig()
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat konfigurasi sistem")
		return
	}
	views.OK(w, "Konfigurasi sistem dimuat", data)
}

func (c *SysConfigController) HandleUpdate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		MaintenanceMode bool `json:"maintenanceMode"`
		MaxFileMb       int  `json:"maxFileMb"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || req.MaxFileMb < 10 {
		views.Fail(w, http.StatusBadRequest, "maxFileMb minimal 10 MB")
		return
	}
	if err := c.repo.UpdateSystemConfig(req.MaintenanceMode, req.MaxFileMb, claims.UserID); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memperbarui konfigurasi sistem")
		return
	}
	c.cache.InvalidateSetting(r.Context(), "maintenance_mode")
	views.OK(w, "Konfigurasi sistem diperbarui dan langsung berlaku global", nil)
}
