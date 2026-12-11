package finance

import (
	"encoding/json"
	"errors"
	"math"
	"net/http"
	"strings"

	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
	saView "minutly-backend/views/superadmin"
)

// FinanceController handles Superadmin financial recap and ledger endpoints (SRP & DIP).
type FinanceController struct {
	repo saModel.FinanceRepository
}

func NewFinanceController(repo saModel.FinanceRepository) *FinanceController {
	return &FinanceController{repo: repo}
}

func (c *FinanceController) HandleOverview(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	period := strings.TrimSpace(r.URL.Query().Get("period"))
	if period == "" {
		period = "Bulanan"
	}
	pg := views.ParsePagination(r, 20)

	overview, totalLedger, err := c.repo.GetOverviewPaginated(period, pg.Filter, pg.Search, pg.Limit, pg.Offset)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat rekap keuangan dari PostgreSQL")
		return
	}

	dto := saView.PresentFinanceOverview(overview)
	meta := views.BuildPaginationMeta(pg.Page, pg.Limit, totalLedger)
	dto.LedgerPagination = saView.LedgerPaginationDTO{
		Page:       meta.Page,
		Limit:      meta.Limit,
		TotalItems: meta.TotalItems,
		TotalPages: meta.TotalPages,
		HasNext:    meta.HasNext,
		HasPrev:    meta.HasPrev,
	}

	views.OK(w, "Rekap keuangan berhasil dimuat", dto)
}

type createLedgerRequest struct {
	EntryType         string `json:"entryType"`
	WorkspaceOrVendor string `json:"workspaceOrVendor"`
	Category          string `json:"category"`
	PaymentChannel    string `json:"paymentChannel"`
	GrossAmountIDR    int64  `json:"grossAmountIdr"`
	Notes             string `json:"notes"`
}

func (c *FinanceController) HandleCreateEntry(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	var req createLedgerRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		views.Fail(w, http.StatusBadRequest, "Payload JSON tidak valid")
		return
	}

	vendorOrWs := strings.TrimSpace(req.WorkspaceOrVendor)
	if vendorOrWs == "" || req.GrossAmountIDR <= 0 {
		views.Fail(w, http.StatusBadRequest, "Nama workspace/vendor dan nominal kotor (> 0) wajib diisi")
		return
	}

	dbEntryType := mapEntryTypeToDB(req.EntryType)
	var tax int64
	if dbEntryType == "income" {
		tax = int64(math.Round(float64(req.GrossAmountIDR) * 0.11))
	}
	net := req.GrossAmountIDR - tax
	status := "Selesai"
	if dbEntryType == "refund" {
		status = "Refund"
	}

	notes := strings.TrimSpace(req.Notes)
	if notes == "" {
		notes = "Pencatatan manual oleh Superadmin"
	}
	category := strings.TrimSpace(req.Category)
	if category == "" {
		category = "Operasional Platform"
	}
	channel := strings.TrimSpace(req.PaymentChannel)
	if channel == "" {
		channel = "Transfer Bank Manual"
	}

	created, err := c.repo.CreateEntry(saModel.CreateLedgerInput{
		EntryType:         dbEntryType,
		WorkspaceOrVendor: vendorOrWs,
		Category:          category,
		PaymentChannel:    channel,
		GrossAmountIDR:    req.GrossAmountIDR,
		TaxIDR:            tax,
		NetAmountIDR:      net,
		Status:            status,
		Notes:             notes,
	})
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mencatat jurnal ke PostgreSQL")
		return
	}

	views.Created(w, "Jurnal keuangan berhasil dicatat", created)
}

type verifyLedgerRequest struct {
	EntryID string `json:"entryId"`
}

func (c *FinanceController) HandleVerifyEntry(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	var req verifyLedgerRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		views.Fail(w, http.StatusBadRequest, "Payload JSON tidak valid")
		return
	}

	entryID := strings.TrimSpace(req.EntryID)
	if entryID == "" {
		views.Fail(w, http.StatusBadRequest, "entryId wajib diisi")
		return
	}

	if err := c.repo.VerifyEntry(entryID); err != nil {
		if errors.Is(err, saModel.ErrLedgerEntryNotFound) {
			views.Fail(w, http.StatusNotFound, "Jurnal keuangan tidak ditemukan")
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal memverifikasi jurnal keuangan")
		return
	}

	views.OK(w, "Jurnal keuangan berhasil diverifikasi", nil)
}

func mapEntryTypeToDB(label string) string {
	switch strings.ToLower(strings.TrimSpace(label)) {
	case "pemasukan", "income":
		return "income"
	case "refund":
		return "refund"
	default:
		return "expense"
	}
}
