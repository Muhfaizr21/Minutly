package superadmin

import (
	"fmt"
	"math"
	"strings"

	saModel "minutly-backend/models/superadmin"
)

type PlanConfigDTO struct {
	ID                  string `json:"id"`
	Name                string `json:"name"`
	PriceIDR            int    `json:"priceIdr"`
	MonthlyMinutes      int    `json:"monthlyMinutes"`
	MaxFileMinutes      int    `json:"maxFileMinutes"`
	RetentionDays       int    `json:"retentionDays"`
	IntegrationsAllowed bool   `json:"integrationsAllowed"`
	ActiveTenants       int    `json:"activeTenants"`
}

type CouponDTO struct {
	ID              string `json:"id"`
	Code            string `json:"code"`
	DiscountPercent int    `json:"discountPercent"`
	MaxUses         int    `json:"maxUses"`
	UsedCount       int    `json:"usedCount"`
	Status          string `json:"status"`
}

type MrrSeriesDTO struct {
	Month string  `json:"month"`
	MRR   float64 `json:"mrr"`
	Cost  float64 `json:"cost"`
}

type TransactionLogDTO struct {
	ID        string `json:"id"`
	Workspace string `json:"workspace"`
	Plan      string `json:"plan"`
	Amount    string `json:"amount"`
	Status    string `json:"status"`
	Date      string `json:"date"`
}

type PlansOverviewDTO struct {
	Plans        []PlanConfigDTO     `json:"plans"`
	Coupons      []CouponDTO         `json:"coupons"`
	MrrSeries    []MrrSeriesDTO      `json:"mrrSeries"`
	Transactions []TransactionLogDTO `json:"transactions"`
}

func PresentPlansOverview(rec saModel.PlansOverviewRecord) PlansOverviewDTO {
	plans := make([]PlanConfigDTO, 0, len(rec.Plans))
	for _, p := range rec.Plans {
		plans = append(plans, PlanConfigDTO{
			ID:                  p.ID,
			Name:                p.Name,
			PriceIDR:            p.PriceIDR,
			MonthlyMinutes:      p.MonthlyMinutes,
			MaxFileMinutes:      p.MaxFileMinutes,
			RetentionDays:       p.RetentionDays,
			IntegrationsAllowed: p.IntegrationsAllowed,
			ActiveTenants:       p.ActiveTenants,
		})
	}

	coupons := make([]CouponDTO, 0, len(rec.Coupons))
	for _, cp := range rec.Coupons {
		status := "Aktif"
		if strings.ToLower(cp.Status) == "expired" {
			status = "Kedaluwarsa"
		}
		coupons = append(coupons, CouponDTO{
			ID:              cp.ID,
			Code:            cp.Code,
			DiscountPercent: cp.DiscountPercent,
			MaxUses:         cp.MaxUses,
			UsedCount:       cp.UsedCount,
			Status:          status,
		})
	}

	mrrSeries := make([]MrrSeriesDTO, 0, len(rec.MrrSeries))
	for _, pt := range rec.MrrSeries {
		mrrSeries = append(mrrSeries, MrrSeriesDTO{
			Month: pt.Month,
			MRR:   math.Round(pt.MrrJuta*100) / 100,
			Cost:  math.Round(pt.CostJuta*100) / 100,
		})
	}

	transactions := make([]TransactionLogDTO, 0, len(rec.Transactions))
	for _, tx := range rec.Transactions {
		transactions = append(transactions, TransactionLogDTO{
			ID:        "INV-" + tx.ID,
			Workspace: tx.Workspace,
			Plan:      tx.Plan,
			Amount:    formatRupiah(tx.NetAmount),
			Status:    tx.Status,
			Date:      tx.RecordedAt,
		})
	}

	return PlansOverviewDTO{
		Plans:        plans,
		Coupons:      coupons,
		MrrSeries:    mrrSeries,
		Transactions: transactions,
	}
}

func formatRupiah(amount int64) string {
	s := fmt.Sprintf("%d", amount)
	n := len(s)
	if n <= 3 {
		return "Rp " + s
	}
	var out []byte
	rem := n % 3
	if rem > 0 {
		out = append(out, s[:rem]...)
	}
	for i := rem; i < n; i += 3 {
		if len(out) > 0 {
			out = append(out, '.')
		}
		out = append(out, s[i:i+3]...)
	}
	return "Rp " + string(out)
}
