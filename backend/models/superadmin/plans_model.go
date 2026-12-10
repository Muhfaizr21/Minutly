package superadmin

import (
	"database/sql"
	"errors"
	"strings"
)

var (
	ErrPlanNotFound      = errors.New("paket tidak ditemukan")
	ErrCouponNotFound    = errors.New("kupon tidak ditemukan")
	ErrCouponCodeExists  = errors.New("kode kupon sudah ada")
)

type PlanConfigRecord struct {
	ID                  string
	Name                string
	PriceIDR            int
	MonthlyMinutes      int
	MaxFileMinutes      int
	RetentionDays       int
	IntegrationsAllowed bool
	ActiveTenants       int
}

type CouponRecord struct {
	ID              string
	Code            string
	DiscountPercent int
	MaxUses         int
	UsedCount       int
	Status          string
}

type MrrSeriesRecord struct {
	Month   string
	MrrJuta float64
	CostJuta float64
}

type TransactionRecord struct {
	ID          string
	Workspace   string
	Plan        string
	NetAmount   int64
	Status      string
	RecordedAt  string
}

type PlansOverviewRecord struct {
	Plans        []PlanConfigRecord
	Coupons      []CouponRecord
	MrrSeries    []MrrSeriesRecord
	Transactions []TransactionRecord
}

// PlansRepository defines persistence operations for Superadmin plans & coupons (DIP).
type PlansRepository interface {
	GetPlansOverview() (PlansOverviewRecord, error)
	IncreasePlanMinutes(planID string, deltaMinutes int) error
	CreateCoupon(code string, discountPercent int, maxUses int) (CouponRecord, error)
	ToggleCouponStatus(couponID string) (string, error)
}

type PostgresPlansModel struct {
	db *sql.DB
}

func NewPostgresPlansModel(db *sql.DB) *PostgresPlansModel {
	return &PostgresPlansModel{db: db}
}

func (m *PostgresPlansModel) GetPlansOverview() (PlansOverviewRecord, error) {
	var overview PlansOverviewRecord

	planRows, err := m.db.Query(`
		SELECT
			p.id,
			p.name,
			p.price_idr,
			p.monthly_minutes,
			p.max_file_minutes,
			p.retention_days,
			p.allow_integrations,
			COUNT(w.id) AS active_tenants
		FROM plans p
		LEFT JOIN workspaces w ON w.plan_id = p.id
		GROUP BY p.id
		ORDER BY p.price_idr ASC
	`)
	if err != nil {
		return overview, err
	}
	defer planRows.Close()

	for planRows.Next() {
		var p PlanConfigRecord
		if err := planRows.Scan(
			&p.ID,
			&p.Name,
			&p.PriceIDR,
			&p.MonthlyMinutes,
			&p.MaxFileMinutes,
			&p.RetentionDays,
			&p.IntegrationsAllowed,
			&p.ActiveTenants,
		); err != nil {
			return overview, err
		}
		overview.Plans = append(overview.Plans, p)
	}

	couponRows, err := m.db.Query(`
		SELECT id::text, code, discount_percent, max_uses, used_count, status
		FROM coupons
		ORDER BY created_at DESC
	`)
	if err != nil {
		return overview, err
	}
	defer couponRows.Close()

	for couponRows.Next() {
		var cp CouponRecord
		if err := couponRows.Scan(
			&cp.ID,
			&cp.Code,
			&cp.DiscountPercent,
			&cp.MaxUses,
			&cp.UsedCount,
			&cp.Status,
		); err != nil {
			return overview, err
		}
		overview.Coupons = append(overview.Coupons, cp)
	}

	mrrRows, err := m.db.Query(`
		SELECT
			TO_CHAR(DATE_TRUNC('month', recorded_at), 'Mon YYYY') AS month_label,
			COALESCE(SUM(CASE WHEN entry_type = 'income' THEN net_amount_idr ELSE 0 END), 0)::float8 / 1000000.0 AS mrr_juta,
			COALESCE(SUM(CASE WHEN entry_type = 'expense' THEN net_amount_idr ELSE 0 END), 0)::float8 / 1000000.0 AS cost_juta
		FROM financial_ledger
		GROUP BY DATE_TRUNC('month', recorded_at)
		ORDER BY DATE_TRUNC('month', recorded_at) ASC
		LIMIT 12
	`)
	if err != nil {
		return overview, err
	}
	defer mrrRows.Close()

	for mrrRows.Next() {
		var pt MrrSeriesRecord
		if err := mrrRows.Scan(&pt.Month, &pt.MrrJuta, &pt.CostJuta); err != nil {
			return overview, err
		}
		overview.MrrSeries = append(overview.MrrSeries, pt)
	}

	txRows, err := m.db.Query(`
		SELECT
			UPPER(LEFT(fl.id::text, 8)) AS faktur,
			COALESCE(w.name, 'Platform') AS workspace_name,
			fl.category,
			fl.net_amount_idr,
			fl.status,
			TO_CHAR(fl.recorded_at, 'DD Mon YYYY')
		FROM financial_ledger fl
		LEFT JOIN workspaces w ON w.id = fl.workspace_id
		WHERE fl.entry_type = 'income'
		ORDER BY fl.recorded_at DESC
		LIMIT 20
	`)
	if err != nil {
		return overview, err
	}
	defer txRows.Close()

	for txRows.Next() {
		var tx TransactionRecord
		if err := txRows.Scan(
			&tx.ID,
			&tx.Workspace,
			&tx.Plan,
			&tx.NetAmount,
			&tx.Status,
			&tx.RecordedAt,
		); err != nil {
			return overview, err
		}
		overview.Transactions = append(overview.Transactions, tx)
	}

	return overview, nil
}

func (m *PostgresPlansModel) IncreasePlanMinutes(planID string, deltaMinutes int) error {
	tx, err := m.db.Begin()
	if err != nil {
		return err
	}
	defer func() {
		_ = tx.Rollback()
	}()

	res, err := tx.Exec(`
		UPDATE plans
		SET monthly_minutes = monthly_minutes + $1
		WHERE id = $2
	`, deltaMinutes, planID)
	if err != nil {
		return err
	}
	rows, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return ErrPlanNotFound
	}

	if _, err := tx.Exec(`
		INSERT INTO audit_logs (action, target_type, target_id, reason)
		VALUES ('UPDATE_PLAN_QUOTA', 'plan', $1, 'Penambahan batas kuota paket bulanan')
	`, planID); err != nil {
		return err
	}

	return tx.Commit()
}

func (m *PostgresPlansModel) CreateCoupon(code string, discountPercent int, maxUses int) (CouponRecord, error) {
	upperCode := strings.ToUpper(strings.TrimSpace(code))
	var exists int
	if err := m.db.QueryRow(`SELECT COUNT(*) FROM coupons WHERE UPPER(code) = $1`, upperCode).Scan(&exists); err != nil {
		return CouponRecord{}, err
	}
	if exists > 0 {
		return CouponRecord{}, ErrCouponCodeExists
	}

	var cp CouponRecord
	err := m.db.QueryRow(`
		INSERT INTO coupons (code, discount_percent, max_uses, used_count, status)
		VALUES ($1, $2, $3, 0, 'active')
		RETURNING id::text, code, discount_percent, max_uses, used_count, status
	`, upperCode, discountPercent, maxUses).Scan(
		&cp.ID,
		&cp.Code,
		&cp.DiscountPercent,
		&cp.MaxUses,
		&cp.UsedCount,
		&cp.Status,
	)
	if err != nil {
		return CouponRecord{}, err
	}

	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (action, target_type, target_id, reason)
		VALUES ('CREATE_COUPON', 'coupon', $1, $2)
	`, cp.ID, "Buat kupon promo "+cp.Code)

	return cp, nil
}

func (m *PostgresPlansModel) ToggleCouponStatus(couponID string) (string, error) {
	var nextStatus string
	err := m.db.QueryRow(`
		UPDATE coupons
		SET status = CASE WHEN status = 'active' THEN 'expired' ELSE 'active' END
		WHERE id::text = $1
		RETURNING status
	`, couponID).Scan(&nextStatus)
	if err == sql.ErrNoRows {
		return "", ErrCouponNotFound
	}
	if err != nil {
		return "", err
	}

	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (action, target_type, target_id, reason)
		VALUES ('TOGGLE_COUPON', 'coupon', $1, $2)
	`, couponID, "Status kupon diubah ke "+nextStatus)

	return nextStatus, nil
}
