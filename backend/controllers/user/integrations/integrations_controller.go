package integrations

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"minutly-backend/config"
	userModel "minutly-backend/models/user"
	"minutly-backend/views"
)

// IntegrationsController manages workspace OAuth/webhook integration toggles.
type IntegrationsController struct {
	repo *userModel.PostgresUserModel
}

func NewIntegrationsController(repo *userModel.PostgresUserModel) *IntegrationsController {
	return &IntegrationsController{repo: repo}
}

func (c *IntegrationsController) HandleToggle(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		IntegrationID string `json:"integrationId"`
		TargetLabel   string `json:"targetLabel"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.IntegrationID) == "" {
		views.Fail(w, http.StatusBadRequest, "integrationId wajib diisi")
		return
	}
	if err := c.repo.ToggleIntegrationConnection(claims.WorkspaceID, req.IntegrationID, req.TargetLabel); err != nil {
		if errors.Is(err, userModel.ErrIntegrationBlocked) {
			views.Fail(w, http.StatusForbidden, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal memperbarui status integrasi")
		return
	}
	views.OK(w, "Status koneksi integrasi diperbarui", nil)
}

func (c *IntegrationsController) HandleToggleAutoSync(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		IntegrationID string `json:"integrationId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.IntegrationID) == "" {
		views.Fail(w, http.StatusBadRequest, "integrationId wajib diisi")
		return
	}
	if err := c.repo.ToggleIntegrationAutoSync(claims.WorkspaceID, req.IntegrationID); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memperbarui pengaturan Auto-Sync")
		return
	}
	views.OK(w, "Auto-Sync integrasi diperbarui", nil)
}
