package prompts

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strings"

	"minutly-backend/config"
	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type PromptsController struct {
	repo *saModel.PostgresOpsModel
}

func NewPromptsController(repo *saModel.PostgresOpsModel) *PromptsController {
	return &PromptsController{repo: repo}
}

func (c *PromptsController) HandleList(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	rows, err := c.repo.ListMasterPrompts()
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat template & prompt AI global")
		return
	}
	views.OK(w, "Daftar template global dimuat", rows)
}

func (c *PromptsController) HandleUpdate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		ID            string `json:"id"`
		Model         string `json:"model"`
		PromptPreview string `json:"promptPreview"`
		TargetPlan    string `json:"targetPlan"`
		IsActive      bool   `json:"isActive"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.ID) == "" {
		views.Fail(w, http.StatusBadRequest, "id template wajib diisi")
		return
	}
	if err := c.repo.UpdateMasterPrompt(req.ID, req.Model, req.PromptPreview, req.TargetPlan, claims.UserID, req.IsActive); err != nil {
		if err == sql.ErrNoRows {
			views.Fail(w, http.StatusNotFound, "Template global tidak ditemukan")
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal memperbarui template global")
		return
	}
	views.OK(w, "System prompt global diperbarui dan tersinkron ke ruang User", nil)
}
