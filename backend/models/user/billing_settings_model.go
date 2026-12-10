package user

import (
	"fmt"
	"math"
	"strings"

	"golang.org/x/crypto/bcrypt"
)

func (m *PostgresUserModel) ChangeWorkspacePlan(workspaceID, userID, planID, couponCode, paymentChannel string) error {
	tx, err := m.db.Begin()
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()

	var planName string
	var priceIdr, monthlyMinutes int
	err = tx.QueryRow(`
		SELECT name, price_idr, monthly_minutes FROM plans WHERE id = $1
	`, strings.ToLower(strings.TrimSpace(planID))).Scan(&planName, &priceIdr, &monthlyMinutes)
	if err != nil {
		return err
	}

	var wsName string
	var usedMinutes int
	if err := tx.QueryRow(`SELECT name, quota_minutes_used FROM workspaces WHERE id::text = $1 FOR UPDATE`, workspaceID).Scan(&wsName, &usedMinutes); err != nil {
		return err
	}

	discountPct := 0
	cleanCoupon := strings.ToUpper(strings.TrimSpace(couponCode))
	if cleanCoupon != "" {
		var couponID string
		var maxUses, usedCount int
		cErr := tx.QueryRow(`
			SELECT id::text, discount_percent, max_uses, used_count
			FROM coupons
			WHERE UPPER(code) = $1 AND status = 'active'
		`, cleanCoupon).Scan(&couponID, &discountPct, &maxUses, &usedCount)
		if cErr != nil || usedCount >= maxUses {
			return ErrCouponInvalid
		}
		if _, err := tx.Exec(`
			UPDATE coupons
			SET used_count = used_count + 1,
			    status = CASE WHEN used_count + 1 >= max_uses THEN 'expired' ELSE status END
			WHERE id::text = $1
		`, couponID); err != nil {
			return err
		}
	}

	newLimit := maxInt(monthlyMinutes, usedMinutes)
	if _, err := tx.Exec(`
		UPDATE workspaces SET plan_id = $1, quota_minutes_limit = $2 WHERE id::text = $3
	`, strings.ToLower(planID), newLimit, workspaceID); err != nil {
		return err
	}

	grossAmount := int64(math.Round(float64(priceIdr) * float64(100-discountPct) / 100.0))
	if grossAmount > 0 {
		ch := strings.TrimSpace(paymentChannel)
		if ch == "" {
			ch = "Virtual Account (Midtrans)"
		}
		tax := int64(math.Round(float64(grossAmount) * 0.11))
		net := grossAmount - tax
		notes := fmt.Sprintf("Upgrade langganan workspace %s ke %s", wsName, planName)
		if cleanCoupon != "" {
			notes += fmt.Sprintf(" (Kupon %s -%d%%)", cleanCoupon, discountPct)
		}
		if _, err := tx.Exec(`
			INSERT INTO financial_ledger (
				entry_type, category, workspace_id, counterparty_name, payment_channel,
				gross_amount_idr, tax_idr, net_amount_idr, status, notes
			)
			VALUES ('income', $1, $2::uuid, $3, $4, $5, $6, $7, 'verified', $8)
		`, "Langganan "+planName, workspaceID, wsName, ch, grossAmount, tax, net, notes); err != nil {
			return err
		}
	}

	_, _ = tx.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'CHANGE_PLAN', 'workspace', $2, $3, 'info')
	`, userID, workspaceID, fmt.Sprintf("Mengubah paket ke %s (Rp %d)", planName, grossAmount))

	return tx.Commit()
}

func (m *PostgresUserModel) RequestAdditionalQuota(workspaceID, userID string, requestedMinutes int, reason string) error {
	if _, err := m.db.Exec(`
		INSERT INTO quota_requests (workspace_id, requested_minutes, reason, status)
		VALUES ($1::uuid, $2, $3, 'pending')
	`, workspaceID, requestedMinutes, reason); err != nil {
		return err
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'REQUEST_QUOTA', 'workspace', $2, $3, 'info')
	`, userID, workspaceID, fmt.Sprintf("Mengajukan tambahan %d menit: %s", requestedMinutes, reason))
	return nil
}

type UpdateProfileSettingsInput struct {
	WorkspaceID          string
	UserID               string
	FullName             string
	JobTitle             string
	WorkspaceName        string
	DefaultLanguage      string
	Timezone             string
	DailyReminderEnabled bool
	ReminderTime         string
	AutoSyncOnComplete   bool
}

func (m *PostgresUserModel) UpdateProfileSettings(in UpdateProfileSettingsInput) error {
	tx, err := m.db.Begin()
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()

	tzDB := parseTimezoneDB(in.Timezone)
	if _, err := tx.Exec(`
		UPDATE users
		SET name = $1, job_title = $2, default_language = $3, timezone = $4
		WHERE id::text = $5 AND workspace_id::text = $6
	`, in.FullName, in.JobTitle, in.DefaultLanguage, tzDB, in.UserID, in.WorkspaceID); err != nil {
		return err
	}

	if _, err := tx.Exec(`
		UPDATE workspaces
		SET name = $1, daily_reminder_enabled = $2, reminder_time = $3, auto_sync_on_complete = $4
		WHERE id::text = $5
	`, in.WorkspaceName, in.DailyReminderEnabled, in.ReminderTime, in.AutoSyncOnComplete, in.WorkspaceID); err != nil {
		return err
	}

	return tx.Commit()
}

func (m *PostgresUserModel) UpdatePassword(userID, currentPassword, newPassword string) error {
	var currentHash string
	if err := m.db.QueryRow(`SELECT password_hash FROM users WHERE id::text = $1`, userID).Scan(&currentHash); err != nil {
		return err
	}
	if err := bcrypt.CompareHashAndPassword([]byte(currentHash), []byte(currentPassword)); err != nil {
		return ErrInvalidPassword
	}
	nextHash, err := bcrypt.GenerateFromPassword([]byte(newPassword), bcrypt.DefaultCost)
	if err != nil {
		return err
	}
	_, err = m.db.Exec(`UPDATE users SET password_hash = $1 WHERE id::text = $2`, string(nextHash), userID)
	return err
}

func (m *PostgresUserModel) CreateSupportTicket(workspaceID, userID, category, priority, trace string) error {
	prio := strings.ToLower(strings.TrimSpace(priority))
	if prio != "high" && prio != "low" {
		prio = "medium"
	}
	if _, err := m.db.Exec(`
		INSERT INTO support_tickets (workspace_id, reporter_id, category, job_ref, technical_trace, priority, status)
		VALUES ($1::uuid, $2::uuid, $3, 'USER-REPORT', $4, $5, 'open')
	`, workspaceID, userID, category, trace, prio); err != nil {
		return err
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'CREATE_SUPPORT_TICKET', 'workspace', $2, $3, 'info')
	`, userID, workspaceID, fmt.Sprintf("Tiket dukungan [%s]: %s", category, trace))
	return nil
}
