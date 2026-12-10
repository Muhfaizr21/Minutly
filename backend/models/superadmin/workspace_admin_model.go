package superadmin

import (
	"database/sql"
	"errors"
)

var ErrWorkspaceNotFound = errors.New("workspace tidak ditemukan")

// TenantWorkspaceRecord represents a real tenant row aggregated from PostgreSQL.
type TenantWorkspaceRecord struct {
	ID           string
	Name         string
	OwnerEmail   string
	PlanID       string
	UsedMinutes  int
	LimitMinutes int
	MembersCount int
	Status       string
	LastJobError string
}

// WorkspaceAdminRepository defines the persistence contract for Superadmin workspace management (DIP).
type WorkspaceAdminRepository interface {
	ListWorkspaces() ([]TenantWorkspaceRecord, error)
	AdjustQuota(workspaceID string, bonusMinutes int, reason string) error
	ToggleSuspend(workspaceID string) (string, error)
}

// PostgresWorkspaceAdminModel implements WorkspaceAdminRepository against PostgreSQL.
type PostgresWorkspaceAdminModel struct {
	db *sql.DB
}

func NewPostgresWorkspaceAdminModel(db *sql.DB) *PostgresWorkspaceAdminModel {
	return &PostgresWorkspaceAdminModel{db: db}
}

func (m *PostgresWorkspaceAdminModel) ListWorkspaces() ([]TenantWorkspaceRecord, error) {
	rows, err := m.db.Query(`
		SELECT
			w.id::text,
			w.name,
			COALESCE((
				SELECT u.email FROM users u
				WHERE u.workspace_id = w.id
				ORDER BY CASE WHEN u.role = 'admin' THEN 0 ELSE 1 END, u.created_at ASC
				LIMIT 1
			), '-') AS owner_email,
			w.plan_id,
			w.quota_minutes_used,
			w.quota_minutes_limit,
			(SELECT COUNT(*) FROM users u WHERE u.workspace_id = w.id) AS members_count,
			w.status,
			COALESCE((
				SELECT jl.error_message FROM job_logs jl
				WHERE jl.workspace_id = w.id AND jl.status = 'failed' AND jl.error_message IS NOT NULL
				ORDER BY jl.created_at DESC
				LIMIT 1
			), '') AS last_job_error
		FROM workspaces w
		ORDER BY w.created_at DESC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var result []TenantWorkspaceRecord
	for rows.Next() {
		var rec TenantWorkspaceRecord
		if scanErr := rows.Scan(
			&rec.ID,
			&rec.Name,
			&rec.OwnerEmail,
			&rec.PlanID,
			&rec.UsedMinutes,
			&rec.LimitMinutes,
			&rec.MembersCount,
			&rec.Status,
			&rec.LastJobError,
		); scanErr != nil {
			return nil, scanErr
		}
		result = append(result, rec)
	}

	return result, rows.Err()
}

func (m *PostgresWorkspaceAdminModel) AdjustQuota(workspaceID string, bonusMinutes int, reason string) error {
	tx, err := m.db.Begin()
	if err != nil {
		return err
	}
	defer func() {
		_ = tx.Rollback()
	}()

	res, err := tx.Exec(`
		UPDATE workspaces
		SET quota_minutes_limit = quota_minutes_limit + $1
		WHERE id::text = $2
	`, bonusMinutes, workspaceID)
	if err != nil {
		return err
	}

	affected, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if affected == 0 {
		return ErrWorkspaceNotFound
	}

	if _, err := tx.Exec(`
		INSERT INTO audit_logs (action, target_type, target_id, reason)
		VALUES ('ADJUST_QUOTA', 'workspace', $1, $2)
	`, workspaceID, reason); err != nil {
		return err
	}

	return tx.Commit()
}

func (m *PostgresWorkspaceAdminModel) ToggleSuspend(workspaceID string) (string, error) {
	tx, err := m.db.Begin()
	if err != nil {
		return "", err
	}
	defer func() {
		_ = tx.Rollback()
	}()

	var nextStatus string
	err = tx.QueryRow(`
		UPDATE workspaces
		SET status = CASE WHEN status = 'active' THEN 'suspended' ELSE 'active' END
		WHERE id::text = $1
		RETURNING status
	`, workspaceID).Scan(&nextStatus)
	if err == sql.ErrNoRows {
		return "", ErrWorkspaceNotFound
	}
	if err != nil {
		return "", err
	}

	if _, err := tx.Exec(`
		INSERT INTO audit_logs (action, target_type, target_id, reason)
		VALUES ('TOGGLE_WORKSPACE_STATUS', 'workspace', $1, $2)
	`, workspaceID, "Status diubah menjadi "+nextStatus); err != nil {
		return "", err
	}

	if err := tx.Commit(); err != nil {
		return "", err
	}
	return nextStatus, nil
}
