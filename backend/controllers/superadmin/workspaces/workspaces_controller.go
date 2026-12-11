package workspaces

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"minutly-backend/config"
	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
	saView "minutly-backend/views/superadmin"
)

// WorkspacesController manages Superadmin tenant workspace endpoints (SRP & DIP).
type WorkspacesController struct {
	repo  saModel.WorkspaceAdminRepository
	cache config.RuntimeCache
}

func NewWorkspacesController(repo saModel.WorkspaceAdminRepository) *WorkspacesController {
	return &WorkspacesController{repo: repo, cache: config.NewNoopRuntimeCache()}
}

func (c *WorkspacesController) SetCache(cache config.RuntimeCache) {
	if cache != nil {
		c.cache = cache
	}
}

func (c *WorkspacesController) HandleList(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	pg := views.ParsePagination(r, 20)
	records, total, err := c.repo.ListWorkspacesPaginated(pg.Limit, pg.Offset, pg.Search, pg.Filter)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat data workspace dari PostgreSQL")
		return
	}

	views.OK(w, "Daftar workspace berhasil dimuat", views.PaginatedResult[saView.TenantWorkspaceDTO]{
		Items:      saView.PresentWorkspaces(records),
		Pagination: views.BuildPaginationMeta(pg.Page, pg.Limit, total),
	})
}

type adjustQuotaRequest struct {
	WorkspaceID  string `json:"workspaceId"`
	BonusMinutes int    `json:"bonusMinutes"`
	Reason       string `json:"reason"`
}

func (c *WorkspacesController) HandleAdjustQuota(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	var req adjustQuotaRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		views.Fail(w, http.StatusBadRequest, "Payload JSON tidak valid")
		return
	}

	req.WorkspaceID = strings.TrimSpace(req.WorkspaceID)
	req.Reason = strings.TrimSpace(req.Reason)
	if req.WorkspaceID == "" || req.BonusMinutes <= 0 || req.Reason == "" {
		views.Fail(w, http.StatusBadRequest, "workspaceId, bonusMinutes (> 0), dan reason wajib diisi")
		return
	}

	if err := c.repo.AdjustQuota(req.WorkspaceID, req.BonusMinutes, req.Reason); err != nil {
		if errors.Is(err, saModel.ErrWorkspaceNotFound) {
			views.Fail(w, http.StatusNotFound, "Workspace tidak ditemukan")
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal memperbarui kuota workspace")
		return
	}

	views.OK(w, "Kuota workspace berhasil ditambahkan dan dicatat di Log Audit", nil)
}

type toggleStatusRequest struct {
	WorkspaceID string `json:"workspaceId"`
}

func (c *WorkspacesController) HandleToggleSuspend(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	var req toggleStatusRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		views.Fail(w, http.StatusBadRequest, "Payload JSON tidak valid")
		return
	}

	req.WorkspaceID = strings.TrimSpace(req.WorkspaceID)
	if req.WorkspaceID == "" {
		views.Fail(w, http.StatusBadRequest, "workspaceId wajib diisi")
		return
	}

	nextStatus, err := c.repo.ToggleSuspend(req.WorkspaceID)
	if err != nil {
		if errors.Is(err, saModel.ErrWorkspaceNotFound) {
			views.Fail(w, http.StatusNotFound, "Workspace tidak ditemukan")
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal mengubah status workspace")
		return
	}

	c.cache.InvalidateWorkspace(r.Context(), req.WorkspaceID)
	views.OK(w, "Status workspace diperbarui", map[string]string{"status": nextStatus})
}
