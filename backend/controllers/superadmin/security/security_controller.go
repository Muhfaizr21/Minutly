package security

import (
	"encoding/json"
	"net/http"
	"strings"

	"minutly-backend/config"
	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type SecurityController struct {
	repo *saModel.PostgresOpsModel
}

func NewSecurityController(repo *saModel.PostgresOpsModel) *SecurityController {
	return &SecurityController{repo: repo}
}

func (c *SecurityController) HandleOverview(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	data, err := c.repo.GetSecurityOverview()
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat data keamanan & API keys")
		return
	}
	views.OK(w, "Data keamanan dimuat", data)
}

func (c *SecurityController) HandleUpdatePolicy(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		BlockDisposableEmail bool `json:"blockDisposableEmail"`
		MaxUploadsPerHour    int  `json:"maxUploadsPerHour"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || req.MaxUploadsPerHour < 1 {
		views.Fail(w, http.StatusBadRequest, "maxUploadsPerHour minimal 1")
		return
	}
	if err := c.repo.UpdateSecurityPolicy(req.BlockDisposableEmail, req.MaxUploadsPerHour, claims.UserID); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal menyimpan kebijakan keamanan")
		return
	}
	views.OK(w, "Kebijakan anti-abuse diperbarui", nil)
}

func (c *SecurityController) HandleUnblockIP(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		ID string `json:"id"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.ID) == "" {
		views.Fail(w, http.StatusBadRequest, "id IP terblokir wajib diisi")
		return
	}
	if err := c.repo.UnblockIP(req.ID, claims.UserID); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal membuka blokir IP")
		return
	}
	views.OK(w, "Blokir IP dicabut", nil)
}

func (c *SecurityController) HandleCreateAPIKey(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		Name         string `json:"name"`
		RateLimitRpm int    `json:"rateLimitRpm"`
	}
	_ = json.NewDecoder(r.Body).Decode(&req)
	name := strings.TrimSpace(req.Name)
	if name == "" {
		name = "Partner Integration Key"
	}
	rpm := req.RateLimitRpm
	if rpm <= 0 {
		rpm = 120
	}

	created, err := c.repo.CreateAPIKey(name, rpm, claims.UserID)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal membuat API Key")
		return
	}
	views.Created(w, "API Key baru dibuat", created)
}

func (c *SecurityController) HandleToggleAPIKey(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		KeyID string `json:"keyId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.KeyID) == "" {
		views.Fail(w, http.StatusBadRequest, "keyId wajib diisi")
		return
	}
	if err := c.repo.ToggleAPIKey(req.KeyID, claims.UserID); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mengubah status API Key")
		return
	}
	views.OK(w, "Status API Key diperbarui", nil)
}
