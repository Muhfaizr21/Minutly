package templates

import (
	"encoding/json"
	"net/http"
	"strings"

	"minutly-backend/config"
	userModel "minutly-backend/models/user"
	"minutly-backend/views"
)

// TemplatesController manages custom workspace meeting summary templates.
type TemplatesController struct {
	repo *userModel.PostgresUserModel
}

func NewTemplatesController(repo *userModel.PostgresUserModel) *TemplatesController {
	return &TemplatesController{repo: repo}
}

func (c *TemplatesController) HandleCreate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		Name          string   `json:"name"`
		Description   string   `json:"description"`
		Sections      []string `json:"sections"`
		AIInstruction string   `json:"aiInstruction"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.Name) == "" || strings.TrimSpace(req.AIInstruction) == "" {
		views.Fail(w, http.StatusBadRequest, "Nama template dan instruksi AI wajib diisi")
		return
	}
	if len(req.Sections) == 0 {
		req.Sections = []string{"Ringkasan Eksekutif", "Keputusan", "Action Items"}
	}
	if err := c.repo.CreateTemplate(claims.WorkspaceID, strings.TrimSpace(req.Name), strings.TrimSpace(req.Description), req.Sections, strings.TrimSpace(req.AIInstruction)); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal menyimpan template kustom")
		return
	}
	views.Created(w, "Template notulen kustom berhasil dibuat", nil)
}
