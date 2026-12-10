package support

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strings"
	"time"

	"minutly-backend/config"
	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type SupportController struct {
	repo   *saModel.PostgresOpsModel
	tokens config.TokenService
}

func NewSupportController(repo *saModel.PostgresOpsModel, tokens config.TokenService) *SupportController {
	return &SupportController{repo: repo, tokens: tokens}
}

func (c *SupportController) HandleList(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	tickets, err := c.repo.ListSupportTickets()
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat tiket dukungan")
		return
	}
	views.OK(w, "Daftar tiket dukungan dimuat", tickets)
}

func (c *SupportController) HandleResolve(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		TicketID string `json:"ticketId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.TicketID) == "" {
		views.Fail(w, http.StatusBadRequest, "ticketId wajib diisi")
		return
	}
	if err := c.repo.ResolveSupportTicket(req.TicketID, claims.UserID); err != nil {
		if err == sql.ErrNoRows {
			views.Fail(w, http.StatusNotFound, "Tiket tidak ditemukan")
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal menyelesaikan tiket")
		return
	}
	views.OK(w, "Tiket dukungan ditandai selesai", nil)
}

func (c *SupportController) HandleImpersonate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		TicketID    string `json:"ticketId"`
		WorkspaceID string `json:"workspaceId"`
		Reason      string `json:"reason"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.Reason) == "" {
		views.Fail(w, http.StatusBadRequest, "Alasan impersonasi (reason) wajib dicatat untuk Log Audit")
		return
	}

	wsID, wsName, err := c.repo.PrepareImpersonationTarget(req.TicketID, req.WorkspaceID, strings.TrimSpace(req.Reason), claims.UserID)
	if err != nil {
		views.Fail(w, http.StatusNotFound, "Workspace target impersonasi tidak ditemukan")
		return
	}

	impToken, err := c.tokens.SignWithOptions(config.TokenClaims{
		UserID:        claims.UserID,
		WorkspaceID:   wsID,
		Email:         claims.Email,
		Role:          "superadmin",
		ReadOnly:      true,
		Impersonating: true,
	}, 15*time.Minute)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal menerbitkan token impersonasi 15 menit")
		return
	}

	views.OK(w, "Sesi Impersonasi Read-Only 15 Menit aktif", map[string]interface{}{
		"impersonationToken": impToken,
		"workspaceId":        wsID,
		"workspaceName":      wsName,
		"expiresInMinutes":   15,
	})
}
