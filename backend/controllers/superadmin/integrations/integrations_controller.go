package integrations

import (
	"encoding/json"
	"net/http"
	"strings"

	"minutly-backend/config"
	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type IntegrationsController struct {
	repo *saModel.PostgresOpsModel
}

func NewIntegrationsController(repo *saModel.PostgresOpsModel) *IntegrationsController {
	return &IntegrationsController{repo: repo}
}

func (c *IntegrationsController) HandleOverview(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	data, err := c.repo.GetIntegrationsOverview()
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat registry OAuth & integrasi")
		return
	}
	views.OK(w, "Data integrasi global dimuat", data)
}

func (c *IntegrationsController) HandleToggle(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		ProviderID string `json:"providerId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.ProviderID) == "" {
		views.Fail(w, http.StatusBadRequest, "providerId wajib diisi")
		return
	}
	if err := c.repo.ToggleOAuthProvider(req.ProviderID, claims.UserID); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mengubah status provider OAuth")
		return
	}
	views.OK(w, "Status provider OAuth diperbarui dan tersinkron ke workspace User", nil)
}

func (c *IntegrationsController) HandleRotateSecret(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	preview, err := c.repo.RotateWebhookSecret(claims.UserID)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal merotasi webhook secret")
		return
	}
	views.OK(w, "X-Minutly-Secret berhasil dirotasi", map[string]string{"webhookSecretPreview": preview})
}
