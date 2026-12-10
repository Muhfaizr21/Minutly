package workspaces

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
	saView "minutly-backend/views/superadmin"
)

// WorkspacesController manages Superadmin tenant workspace endpoints (SRP & DIP).
type WorkspacesController struct {
	repo saModel.WorkspaceAdminRepository
}

func NewWorkspacesController(repo saModel.WorkspaceAdminRepository) *WorkspacesController {
	return &WorkspacesController{repo: repo}
}

func (c *WorkspacesController) HandleList(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	records, err := c.repo.ListWorkspaces()
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat data workspace dari PostgreSQL")
		return
	}

	views.OK(w, "Daftar workspace berhasil dimuat", saView.PresentWorkspaces(records))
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

	views.OK(w, "Status workspace diperbarui", map[string]string{"status": nextStatus})
}
