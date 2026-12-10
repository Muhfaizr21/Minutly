package plans

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
	saView "minutly-backend/views/superadmin"
)

// PlansController manages Superadmin plans, coupons, and MRR overview endpoints (SRP & DIP).
type PlansController struct {
	repo saModel.PlansRepository
}

func NewPlansController(repo saModel.PlansRepository) *PlansController {
	return &PlansController{repo: repo}
}

func (c *PlansController) HandleOverview(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	overview, err := c.repo.GetPlansOverview()
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat data paket dan kupon dari PostgreSQL")
		return
	}

	views.OK(w, "Data paket & transaksi berhasil dimuat", saView.PresentPlansOverview(overview))
}

type increaseMinutesRequest struct {
	PlanID       string `json:"planId"`
	DeltaMinutes int    `json:"deltaMinutes"`
}

func (c *PlansController) HandleIncreaseMinutes(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	var req increaseMinutesRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		views.Fail(w, http.StatusBadRequest, "Payload JSON tidak valid")
		return
	}

	req.PlanID = strings.TrimSpace(req.PlanID)
	if req.PlanID == "" || req.DeltaMinutes <= 0 {
		views.Fail(w, http.StatusBadRequest, "planId dan deltaMinutes (> 0) wajib diisi")
		return
	}

	if err := c.repo.IncreasePlanMinutes(req.PlanID, req.DeltaMinutes); err != nil {
		if errors.Is(err, saModel.ErrPlanNotFound) {
			views.Fail(w, http.StatusNotFound, "Paket tidak ditemukan")
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal menambah batas menit paket")
		return
	}

	views.OK(w, "Batas menit paket berhasil ditambah", nil)
}

type createCouponRequest struct {
	Code            string `json:"code"`
	DiscountPercent int    `json:"discountPercent"`
	MaxUses         int    `json:"maxUses"`
}

func (c *PlansController) HandleCreateCoupon(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	var req createCouponRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		views.Fail(w, http.StatusBadRequest, "Payload JSON tidak valid")
		return
	}

	code := strings.TrimSpace(req.Code)
	if len(code) < 3 || req.DiscountPercent < 1 || req.DiscountPercent > 100 {
		views.Fail(w, http.StatusBadRequest, "Kode kupon minimal 3 karakter dan diskon antara 1% - 100%")
		return
	}
	if req.MaxUses <= 0 {
		req.MaxUses = 200
	}

	coupon, err := c.repo.CreateCoupon(code, req.DiscountPercent, req.MaxUses)
	if err != nil {
		if errors.Is(err, saModel.ErrCouponCodeExists) {
			views.Fail(w, http.StatusConflict, "Kode kupon sudah terdaftar")
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal membuat kupon baru")
		return
	}

	views.Created(w, "Kupon promo berhasil dibuat", coupon)
}

type toggleCouponRequest struct {
	CouponID string `json:"couponId"`
}

func (c *PlansController) HandleToggleCoupon(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	var req toggleCouponRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		views.Fail(w, http.StatusBadRequest, "Payload JSON tidak valid")
		return
	}

	req.CouponID = strings.TrimSpace(req.CouponID)
	if req.CouponID == "" {
		views.Fail(w, http.StatusBadRequest, "couponId wajib diisi")
		return
	}

	nextStatus, err := c.repo.ToggleCouponStatus(req.CouponID)
	if err != nil {
		if errors.Is(err, saModel.ErrCouponNotFound) {
			views.Fail(w, http.StatusNotFound, "Kupon tidak ditemukan")
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal mengubah status kupon")
		return
	}

	views.OK(w, "Status kupon diperbarui", map[string]string{"status": nextStatus})
}
