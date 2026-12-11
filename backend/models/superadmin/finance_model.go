package superadmin

import (
	"database/sql"
	"errors"
	"strings"
)

var ErrLedgerEntryNotFound = errors.New("jurnal keuangan tidak ditemukan")

type CashflowPointRecord struct {
	Label           string
	PendapatanJuta  float64
	PengeluaranJuta float64
	PajakJuta       float64
}

type CategoryAggregateRecord struct {
	Category     string
	TotalJuta    float64
	Transactions int
}

type ChannelAggregateRecord struct {
	Channel      string
	VolumeJuta   float64
	Transactions int
}

type FinancialLedgerRecord struct {
	ID                string
	EntryType         string
	WorkspaceOrVendor string
	Category          string
	PaymentChannel    string
	GrossAmountIDR    int64
	TaxIDR            int64
	NetAmountIDR      int64
	Status            string
	RecordedAt        string
	Notes             string
}

type FinanceOverviewRecord struct {
	Period           string
	CashflowSeries   []CashflowPointRecord
	Contributors     []CategoryAggregateRecord
	PaymentChannels  []ChannelAggregateRecord
	Expenses         []CategoryAggregateRecord
	Ledger           []FinancialLedgerRecord
	TotalRevenueIDR  int64
	TotalExpenseIDR  int64
	TotalTaxIDR      int64
	PendingTotalIDR  int64
	PendingTotalJuta float64
}

type CreateLedgerInput struct {
	EntryType         string
	WorkspaceOrVendor string
	Category          string
	PaymentChannel    string
	GrossAmountIDR    int64
	TaxIDR            int64
	NetAmountIDR      int64
	Status            string
	Notes             string
}

// FinanceRepository defines persistence operations for Superadmin financial recap (DIP).
type FinanceRepository interface {
	GetOverview(period string) (FinanceOverviewRecord, error)
	GetOverviewPaginated(period, entryTypeFilter, search string, limit, offset int) (FinanceOverviewRecord, int, error)
	CreateEntry(input CreateLedgerInput) (FinancialLedgerRecord, error)
	VerifyEntry(entryID string) error
}

type PostgresFinanceModel struct {
	db *sql.DB
}

func NewPostgresFinanceModel(db *sql.DB) *PostgresFinanceModel {
	return &PostgresFinanceModel{db: db}
}

func (m *PostgresFinanceModel) GetOverview(period string) (FinanceOverviewRecord, error) {
	overview, _, err := m.GetOverviewPaginated(period, "", "", 50, 0)
	return overview, err
}

func (m *PostgresFinanceModel) GetOverviewPaginated(period, entryTypeFilter, search string, limit, offset int) (FinanceOverviewRecord, int, error) {
	if limit <= 0 || limit > 100 {
		limit = 20
	}
	if offset < 0 {
		offset = 0
	}
	overview := FinanceOverviewRecord{Period: period}

	bucketExpr, labelExpr := resolvePeriodBucket(period)
	cashflowQuery := `
		SELECT
			` + labelExpr + ` AS bucket_label,
			COALESCE(SUM(CASE WHEN entry_type = 'income' THEN gross_amount_idr ELSE 0 END), 0)::float8 / 1000000.0,
			COALESCE(SUM(CASE WHEN entry_type IN ('expense', 'refund') THEN net_amount_idr ELSE 0 END), 0)::float8 / 1000000.0,
			COALESCE(SUM(tax_idr), 0)::float8 / 1000000.0
		FROM financial_ledger
		GROUP BY ` + bucketExpr + `, ` + labelExpr + `
		ORDER BY ` + bucketExpr + ` ASC
		LIMIT 12
	`
	rows, err := m.db.Query(cashflowQuery)
	if err != nil {
		return overview, 0, err
	}
	defer rows.Close()

	for rows.Next() {
		var pt CashflowPointRecord
		if scanErr := rows.Scan(&pt.Label, &pt.PendapatanJuta, &pt.PengeluaranJuta, &pt.PajakJuta); scanErr != nil {
			return overview, 0, scanErr
		}
		overview.CashflowSeries = append(overview.CashflowSeries, pt)
	}

	contribRows, err := m.db.Query(`
		SELECT
			category,
			COALESCE(SUM(gross_amount_idr), 0)::float8 / 1000000.0,
			COUNT(*)
		FROM financial_ledger
		WHERE entry_type = 'income'
		GROUP BY category
		ORDER BY SUM(gross_amount_idr) DESC
	`)
	if err != nil {
		return overview, 0, err
	}
	defer contribRows.Close()

	for contribRows.Next() {
		var rec CategoryAggregateRecord
		if scanErr := contribRows.Scan(&rec.Category, &rec.TotalJuta, &rec.Transactions); scanErr != nil {
			return overview, 0, scanErr
		}
		overview.Contributors = append(overview.Contributors, rec)
	}

	channelRows, err := m.db.Query(`
		SELECT
			payment_channel,
			COALESCE(SUM(gross_amount_idr), 0)::float8 / 1000000.0,
			COUNT(*)
		FROM financial_ledger
		WHERE entry_type = 'income'
		GROUP BY payment_channel
		ORDER BY SUM(gross_amount_idr) DESC
	`)
	if err != nil {
		return overview, 0, err
	}
	defer channelRows.Close()

	for channelRows.Next() {
		var ch ChannelAggregateRecord
		if scanErr := channelRows.Scan(&ch.Channel, &ch.VolumeJuta, &ch.Transactions); scanErr != nil {
			return overview, 0, scanErr
		}
		overview.PaymentChannels = append(overview.PaymentChannels, ch)
	}

	expRows, err := m.db.Query(`
		SELECT
			category,
			COALESCE(SUM(net_amount_idr), 0)::float8 / 1000000.0,
			COUNT(*)
		FROM financial_ledger
		WHERE entry_type = 'expense'
		GROUP BY category
		ORDER BY SUM(net_amount_idr) DESC
	`)
	if err != nil {
		return overview, 0, err
	}
	defer expRows.Close()

	for expRows.Next() {
		var ex CategoryAggregateRecord
		if scanErr := expRows.Scan(&ex.Category, &ex.TotalJuta, &ex.Transactions); scanErr != nil {
			return overview, 0, scanErr
		}
		overview.Expenses = append(overview.Expenses, ex)
	}

	_ = m.db.QueryRow(`
		SELECT
			COALESCE(SUM(CASE WHEN entry_type = 'income' THEN gross_amount_idr ELSE 0 END), 0),
			COALESCE(SUM(CASE WHEN entry_type IN ('expense', 'refund') THEN net_amount_idr ELSE 0 END), 0),
			COALESCE(SUM(tax_idr), 0),
			COALESCE(SUM(CASE WHEN entry_type = 'refund' OR status = 'Tertunda' THEN net_amount_idr ELSE 0 END), 0)
		FROM financial_ledger
	`).Scan(&overview.TotalRevenueIDR, &overview.TotalExpenseIDR, &overview.TotalTaxIDR, &overview.PendingTotalIDR)
	overview.PendingTotalJuta = float64(overview.PendingTotalIDR) / 1000000.0

	dbType := ""
	switch strings.ToLower(strings.TrimSpace(entryTypeFilter)) {
	case "pemasukan", "income":
		dbType = "income"
	case "pengeluaran", "expense":
		dbType = "expense"
	case "refund":
		dbType = "refund"
	}
	cleanQ := strings.TrimSpace(search)

	var totalLedger int
	if err := m.db.QueryRow(`
		SELECT COUNT(*)
		FROM financial_ledger fl
		LEFT JOIN workspaces w ON w.id = fl.workspace_id
		WHERE ($1 = '' OR fl.entry_type = $1)
		  AND ($2 = '' OR fl.category ILIKE '%' || $2 || '%' OR fl.counterparty_name ILIKE '%' || $2 || '%' OR COALESCE(w.name, '') ILIKE '%' || $2 || '%')
	`, dbType, cleanQ).Scan(&totalLedger); err != nil {
		return overview, 0, err
	}

	ledgerRows, err := m.db.Query(`
		SELECT
			fl.id::text,
			fl.entry_type,
			CASE
				WHEN fl.counterparty_name <> '' THEN fl.counterparty_name
				ELSE COALESCE(w.name, 'Platform')
			END AS counterparty,
			fl.category,
			fl.payment_channel,
			fl.gross_amount_idr,
			fl.tax_idr,
			fl.net_amount_idr,
			fl.status,
			TO_CHAR(fl.recorded_at, 'DD Mon YYYY · HH24:MI'),
			fl.notes
		FROM financial_ledger fl
		LEFT JOIN workspaces w ON w.id = fl.workspace_id
		WHERE ($1 = '' OR fl.entry_type = $1)
		  AND ($2 = '' OR fl.category ILIKE '%' || $2 || '%' OR fl.counterparty_name ILIKE '%' || $2 || '%' OR COALESCE(w.name, '') ILIKE '%' || $2 || '%')
		ORDER BY fl.recorded_at DESC
		LIMIT $3 OFFSET $4
	`, dbType, cleanQ, limit, offset)
	if err != nil {
		return overview, 0, err
	}
	defer ledgerRows.Close()

	for ledgerRows.Next() {
		var row FinancialLedgerRecord
		if scanErr := ledgerRows.Scan(
			&row.ID,
			&row.EntryType,
			&row.WorkspaceOrVendor,
			&row.Category,
			&row.PaymentChannel,
			&row.GrossAmountIDR,
			&row.TaxIDR,
			&row.NetAmountIDR,
			&row.Status,
			&row.RecordedAt,
			&row.Notes,
		); scanErr != nil {
			return overview, 0, scanErr
		}
		overview.Ledger = append(overview.Ledger, row)
	}

	return overview, totalLedger, nil
}

func (m *PostgresFinanceModel) CreateEntry(input CreateLedgerInput) (FinancialLedgerRecord, error) {
	tx, err := m.db.Begin()
	if err != nil {
		return FinancialLedgerRecord{}, err
	}
	defer func() {
		_ = tx.Rollback()
	}()

	var rec FinancialLedgerRecord
	err = tx.QueryRow(`
		INSERT INTO financial_ledger (entry_type, category, counterparty_name, payment_channel, gross_amount_idr, tax_idr, net_amount_idr, status, notes)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		RETURNING id::text, entry_type, counterparty_name, category, payment_channel, gross_amount_idr, tax_idr, net_amount_idr, status, TO_CHAR(recorded_at, 'DD Mon YYYY · HH24:MI'), notes
	`,
		input.EntryType,
		input.Category,
		input.WorkspaceOrVendor,
		input.PaymentChannel,
		input.GrossAmountIDR,
		input.TaxIDR,
		input.NetAmountIDR,
		input.Status,
		input.Notes,
	).Scan(
		&rec.ID,
		&rec.EntryType,
		&rec.WorkspaceOrVendor,
		&rec.Category,
		&rec.PaymentChannel,
		&rec.GrossAmountIDR,
		&rec.TaxIDR,
		&rec.NetAmountIDR,
		&rec.Status,
		&rec.RecordedAt,
		&rec.Notes,
	)
	if err != nil {
		return FinancialLedgerRecord{}, err
	}

	if _, err := tx.Exec(`
		INSERT INTO audit_logs (action, target_type, target_id, reason)
		VALUES ('CREATE_FINANCE_ENTRY', 'financial_ledger', $1, $2)
	`, rec.ID, "Catat jurnal "+input.EntryType+" untuk "+input.WorkspaceOrVendor); err != nil {
		return FinancialLedgerRecord{}, err
	}

	if err := tx.Commit(); err != nil {
		return FinancialLedgerRecord{}, err
	}
	return rec, nil
}

func (m *PostgresFinanceModel) VerifyEntry(entryID string) error {
	tx, err := m.db.Begin()
	if err != nil {
		return err
	}
	defer func() {
		_ = tx.Rollback()
	}()

	res, err := tx.Exec(`
		UPDATE financial_ledger
		SET status = 'Selesai'
		WHERE id::text = $1
	`, entryID)
	if err != nil {
		return err
	}
	affected, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if affected == 0 {
		return ErrLedgerEntryNotFound
	}

	if _, err := tx.Exec(`
		INSERT INTO audit_logs (action, target_type, target_id, reason)
		VALUES ('VERIFY_FINANCE_ENTRY', 'financial_ledger', $1, 'Verifikasi settlement jurnal keuangan')
	`, entryID); err != nil {
		return err
	}

	return tx.Commit()
}

func resolvePeriodBucket(period string) (string, string) {
	switch strings.ToLower(strings.TrimSpace(period)) {
	case "mingguan":
		return "DATE_TRUNC('day', recorded_at)", "TO_CHAR(DATE_TRUNC('day', recorded_at), 'DD Mon')"
	case "kuartalan":
		return "DATE_TRUNC('quarter', recorded_at)", `TO_CHAR(DATE_TRUNC('quarter', recorded_at), '"Q"Q YYYY')`
	case "tahunan":
		return "DATE_TRUNC('year', recorded_at)", "TO_CHAR(DATE_TRUNC('year', recorded_at), 'YYYY')"
	default:
		return "DATE_TRUNC('month', recorded_at)", "TO_CHAR(DATE_TRUNC('month', recorded_at), 'Mon YY')"
	}
}
