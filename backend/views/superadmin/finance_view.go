package superadmin

import (
	"fmt"
	"math"
	"strings"

	saModel "minutly-backend/models/superadmin"
)

type CashflowPointDTO struct {
	Label           string  `json:"label"`
	PendapatanJuta  float64 `json:"pendapatanJuta"`
	PengeluaranJuta float64 `json:"pengeluaranJuta"`
	LabaBersihJuta  float64 `json:"labaBersihJuta"`
	PajakJuta       float64 `json:"pajakJuta"`
}

type RevenueContributorDTO struct {
	ID           string  `json:"id"`
	Name         string  `json:"name"`
	Category     string  `json:"category"`
	AmountJuta   float64 `json:"amountJuta"`
	SharePercent int     `json:"sharePercent"`
	Color        string  `json:"color"`
}

type PaymentChannelDTO struct {
	Channel      string  `json:"channel"`
	VolumeJuta   float64 `json:"volumeJuta"`
	Transactions int     `json:"transactions"`
	FeePercent   float64 `json:"feePercent"`
}

type ExpenseAllocationDTO struct {
	Category     string  `json:"category"`
	AmountJuta   float64 `json:"amountJuta"`
	SharePercent int     `json:"sharePercent"`
}

type MarginDriverDTO struct {
	ID          string `json:"id"`
	Title       string `json:"title"`
	ImpactLabel string `json:"impactLabel"`
	IsPositive  bool   `json:"isPositive"`
	Detail      string `json:"detail"`
	ActionHref  string `json:"actionHref"`
	ActionLabel string `json:"actionLabel"`
}

type LedgerEntryDTO struct {
	ID                string `json:"id"`
	ShortCode         string `json:"shortCode"`
	EntryType         string `json:"entryType"`
	WorkspaceOrVendor string `json:"workspaceOrVendor"`
	Category          string `json:"category"`
	PaymentChannel    string `json:"paymentChannel"`
	GrossAmountIDR    int64  `json:"grossAmountIdr"`
	TaxIDR            int64  `json:"taxIdr"`
	NetAmountIDR      int64  `json:"netAmountIdr"`
	Status            string `json:"status"`
	RecordedAt        string `json:"recordedAt"`
	Notes             string `json:"notes"`
}

type LedgerPaginationDTO struct {
	Page       int  `json:"page"`
	Limit      int  `json:"limit"`
	TotalItems int  `json:"totalItems"`
	TotalPages int  `json:"totalPages"`
	HasNext    bool `json:"hasNext"`
	HasPrev    bool `json:"hasPrev"`
}

type FinanceOverviewDTO struct {
	Period             string                  `json:"period"`
	CashflowSeries     []CashflowPointDTO      `json:"cashflowSeries"`
	Contributors       []RevenueContributorDTO `json:"contributors"`
	PaymentChannels    []PaymentChannelDTO     `json:"paymentChannels"`
	ExpenseAllocations []ExpenseAllocationDTO  `json:"expenseAllocations"`
	MarginDrivers      []MarginDriverDTO       `json:"marginDrivers"`
	Ledger             []LedgerEntryDTO        `json:"ledger"`
	LedgerPagination   LedgerPaginationDTO     `json:"ledgerPagination"`
	TotalRevenueIDR    int64                   `json:"totalRevenueIdr"`
	TotalExpenseIDR    int64                   `json:"totalExpenseIdr"`
	TotalNetIDR        int64                   `json:"totalNetIdr"`
	TotalTaxIDR        int64                   `json:"totalTaxIdr"`
	PendingTotalIDR    int64                   `json:"pendingTotalIdr"`
	PendingTotalJuta   float64                 `json:"pendingTotalJuta"`
}

var contributorPalette = []string{"#F26522", "#1B4965", "#10B981", "#7C3AED", "#F59E0B"}

func PresentFinanceOverview(rec saModel.FinanceOverviewRecord) FinanceOverviewDTO {
	cashflow := make([]CashflowPointDTO, 0, len(rec.CashflowSeries))
	for _, pt := range rec.CashflowSeries {
		net := pt.PendapatanJuta - pt.PengeluaranJuta
		cashflow = append(cashflow, CashflowPointDTO{
			Label:           pt.Label,
			PendapatanJuta:  round1(pt.PendapatanJuta),
			PengeluaranJuta: round1(pt.PengeluaranJuta),
			LabaBersihJuta:  round1(net),
			PajakJuta:       round1(pt.PajakJuta),
		})
	}

	var totalIncomeJuta float64
	for _, c := range rec.Contributors {
		totalIncomeJuta += c.TotalJuta
	}
	contributors := make([]RevenueContributorDTO, 0, len(rec.Contributors))
	for i, c := range rec.Contributors {
		pct := 0
		if totalIncomeJuta > 0 {
			pct = int(math.Round((c.TotalJuta / totalIncomeJuta) * 100))
		}
		contributors = append(contributors, RevenueContributorDTO{
			ID:           fmt.Sprintf("contrib-%d", i+1),
			Name:         c.Category,
			Category:     fmt.Sprintf("%d transaksi", c.Transactions),
			AmountJuta:   round1(c.TotalJuta),
			SharePercent: pct,
			Color:        contributorPalette[i%len(contributorPalette)],
		})
	}

	channels := make([]PaymentChannelDTO, 0, len(rec.PaymentChannels))
	for _, ch := range rec.PaymentChannels {
		channels = append(channels, PaymentChannelDTO{
			Channel:      ch.Channel,
			VolumeJuta:   round1(ch.VolumeJuta),
			Transactions: ch.Transactions,
			FeePercent:   resolveChannelFee(ch.Channel),
		})
	}

	var totalExpJuta float64
	for _, ex := range rec.Expenses {
		totalExpJuta += ex.TotalJuta
	}
	expenses := make([]ExpenseAllocationDTO, 0, len(rec.Expenses))
	for _, ex := range rec.Expenses {
		pct := 0
		if totalExpJuta > 0 {
			pct = int(math.Round((ex.TotalJuta / totalExpJuta) * 100))
		}
		expenses = append(expenses, ExpenseAllocationDTO{
			Category:     ex.Category,
			AmountJuta:   round1(ex.TotalJuta),
			SharePercent: pct,
		})
	}

	ledger := make([]LedgerEntryDTO, 0, len(rec.Ledger))
	pendingCount := 0
	for _, row := range rec.Ledger {
		if row.Status == "Tertunda" {
			pendingCount++
		}
		statusLabel := row.Status
		if strings.EqualFold(statusLabel, "verified") {
			statusLabel = "Selesai"
		}
		ledger = append(ledger, LedgerEntryDTO{
			ID:                row.ID,
			ShortCode:         "FIN-" + strings.ToUpper(row.ID[:6]),
			EntryType:         mapEntryTypeLabel(row.EntryType),
			WorkspaceOrVendor: row.WorkspaceOrVendor,
			Category:          row.Category,
			PaymentChannel:    row.PaymentChannel,
			GrossAmountIDR:    row.GrossAmountIDR,
			TaxIDR:            row.TaxIDR,
			NetAmountIDR:      row.NetAmountIDR,
			Status:            statusLabel,
			RecordedAt:        row.RecordedAt,
			Notes:             row.Notes,
		})
	}

	drivers := buildMarginDrivers(contributors, expenses, pendingCount)

	return FinanceOverviewDTO{
		Period:             rec.Period,
		CashflowSeries:     cashflow,
		Contributors:       contributors,
		PaymentChannels:    channels,
		ExpenseAllocations: expenses,
		MarginDrivers:      drivers,
		Ledger:             ledger,
		TotalRevenueIDR:    rec.TotalRevenueIDR,
		TotalExpenseIDR:    rec.TotalExpenseIDR,
		TotalNetIDR:        rec.TotalRevenueIDR - rec.TotalExpenseIDR,
		TotalTaxIDR:        rec.TotalTaxIDR,
		PendingTotalIDR:    rec.PendingTotalIDR,
		PendingTotalJuta:   round1(rec.PendingTotalJuta),
	}
}

func buildMarginDrivers(
	contributors []RevenueContributorDTO,
	expenses []ExpenseAllocationDTO,
	pendingCount int,
) []MarginDriverDTO {
	drivers := make([]MarginDriverDTO, 0, 3)

	if len(contributors) > 0 {
		top := contributors[0]
		drivers = append(drivers, MarginDriverDTO{
			ID:          "drv-rev",
			Title:       "Kontributor Utama: " + top.Name,
			ImpactLabel: fmt.Sprintf("%d%% Porsi (Rp %.1f jt)", top.SharePercent, top.AmountJuta),
			IsPositive:  true,
			Detail:      "Sumber pendapatan terbesar yang tercatat di PostgreSQL financial_ledger.",
			ActionHref:  "/superadmin/plans",
			ActionLabel: "Kelola Paket & Kupon",
		})
	}

	if len(expenses) > 0 {
		topExp := expenses[0]
		drivers = append(drivers, MarginDriverDTO{
			ID:          "drv-exp",
			Title:       "Pos Biaya Terbesar: " + topExp.Category,
			ImpactLabel: fmt.Sprintf("-Rp %.1f jt (%d%%)", topExp.AmountJuta, topExp.SharePercent),
			IsPositive:  false,
			Detail:      "Evaluasi efisiensi konsumsi API STT & LLM pada tenant aktif.",
			ActionHref:  "/superadmin/ai-cost",
			ActionLabel: "Audit Biaya AI",
		})
	}

	drivers = append(drivers, MarginDriverDTO{
		ID:          "drv-pending",
		Title:       "Antrean Verifikasi Settlement",
		ImpactLabel: fmt.Sprintf("%d Jurnal Tertunda", pendingCount),
		IsPositive:  pendingCount == 0,
		Detail:      "Pastikan pembayaran tertunda diverifikasi sebelum periode tutup buku.",
		ActionHref:  "/superadmin/workspaces",
		ActionLabel: "Cek Tenant Terkait",
	})

	return drivers
}

func mapEntryTypeLabel(raw string) string {
	switch strings.ToLower(raw) {
	case "income":
		return "Pemasukan"
	case "refund":
		return "Refund"
	default:
		return "Pengeluaran"
	}
}

func resolveChannelFee(channel string) float64 {
	lower := strings.ToLower(channel)
	switch {
	case strings.Contains(lower, "qris"):
		return 0.7
	case strings.Contains(lower, "virtual"):
		return 1.2
	case strings.Contains(lower, "kartu"):
		return 2.9
	default:
		return 0.0
	}
}

func round1(v float64) float64 {
	return math.Round(v*10) / 10
}
