package billing

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"minutly-backend/config"
	userModel "minutly-backend/models/user"
	"minutly-backend/views"
)

// BillingController handles workspace plan upgrades (synchronized with financial_ledger) and quota requests.
type BillingController struct {
	repo *userModel.PostgresUserModel
}

func NewBillingController(repo *userModel.PostgresUserModel) *BillingController {
	return &BillingController{repo: repo}
}

func (c *BillingController) HandleChangePlan(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		PlanID         string `json:"planId"`
		CouponCode     string `json:"couponCode"`
		PaymentChannel string `json:"paymentChannel"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.PlanID) == "" {
		views.Fail(w, http.StatusBadRequest, "planId wajib diisi")
		return
	}
	if err := c.repo.ChangeWorkspacePlan(claims.WorkspaceID, claims.UserID, req.PlanID, req.CouponCode, req.PaymentChannel); err != nil {
		if errors.Is(err, userModel.ErrCouponInvalid) {
			views.Fail(w, http.StatusBadRequest, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal memperbarui paket langganan")
		return
	}
	views.OK(w, "Paket langganan berhasil diperbarui dan tercatat di buku besar keuangan", nil)
}

func (c *BillingController) HandleRequestQuota(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		RequestedMinutes int    `json:"requestedMinutes"`
		Reason           string `json:"reason"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || req.RequestedMinutes <= 0 || strings.TrimSpace(req.Reason) == "" {
		views.Fail(w, http.StatusBadRequest, "requestedMinutes (> 0) dan reason wajib diisi")
		return
	}
	if err := c.repo.RequestAdditionalQuota(claims.WorkspaceID, claims.UserID, req.RequestedMinutes, strings.TrimSpace(req.Reason)); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mengajukan permintaan kuota")
		return
	}
	views.Created(w, "Permintaan tambahan kuota dikirim ke Superadmin", nil)
}
