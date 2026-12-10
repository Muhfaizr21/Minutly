package auth

import (
	"database/sql"
	"errors"
	"strings"

	"minutly-backend/config"
)

var (
	ErrUserNotFound       = errors.New("akun tidak ditemukan")
	ErrEmailAlreadyInUse  = errors.New("email sudah terdaftar")
	ErrUserInactive       = errors.New("akun dinonaktifkan oleh administrator")
	ErrDisposableBlocked  = errors.New("pendaftaran menggunakan email sementara (disposable) diblokir")
)

// AuthUserRecord represents a persisted user entity for authentication flows.
type AuthUserRecord struct {
	ID            string
	WorkspaceID   string
	WorkspaceName string
	Name          string
	Email         string
	PasswordHash  string
	Role          string
	JobTitle      string
	Timezone      string
	IsActive      bool
}

// RegisterUserInput carries validated data for creating a new workspace and user account.
type RegisterUserInput struct {
	FullName      string
	Email         string
	PasswordHash  string
	WorkspaceName string
	ClientIP      string
}

// AuthRepository defines the persistence boundary for authentication (DIP).
type AuthRepository interface {
	FindByEmail(email string) (AuthUserRecord, error)
	FindByID(userID string) (AuthUserRecord, error)
	UpdateLastLoginIP(userID, ip string)
	IsDisposableBlockingEnabled() bool
	RecordBlockedAttempt(ip, reason string)
	CreateWorkspaceAndUser(input RegisterUserInput) (AuthUserRecord, error)
}

// PostgresAuthModel implements AuthRepository against PostgreSQL.
type PostgresAuthModel struct {
	db *sql.DB
}

func NewPostgresAuthModel(db *sql.DB) *PostgresAuthModel {
	return &PostgresAuthModel{db: db}
}

func (m *PostgresAuthModel) FindByEmail(email string) (AuthUserRecord, error) {
	var rec AuthUserRecord
	err := m.db.QueryRow(`
		SELECT u.id::text, u.workspace_id::text, w.name, u.name, u.email, u.password_hash, u.role, u.job_title, u.timezone, u.is_active
		FROM users u
		JOIN workspaces w ON w.id = u.workspace_id
		WHERE LOWER(u.email) = LOWER($1)
		LIMIT 1
	`, strings.TrimSpace(email)).Scan(
		&rec.ID,
		&rec.WorkspaceID,
		&rec.WorkspaceName,
		&rec.Name,
		&rec.Email,
		&rec.PasswordHash,
		&rec.Role,
		&rec.JobTitle,
		&rec.Timezone,
		&rec.IsActive,
	)
	if err == sql.ErrNoRows {
		return AuthUserRecord{}, ErrUserNotFound
	}
	return rec, err
}

func (m *PostgresAuthModel) FindByID(userID string) (AuthUserRecord, error) {
	var rec AuthUserRecord
	err := m.db.QueryRow(`
		SELECT u.id::text, u.workspace_id::text, w.name, u.name, u.email, u.password_hash, u.role, u.job_title, u.timezone, u.is_active
		FROM users u
		JOIN workspaces w ON w.id = u.workspace_id
		WHERE u.id::text = $1
		LIMIT 1
	`, userID).Scan(
		&rec.ID,
		&rec.WorkspaceID,
		&rec.WorkspaceName,
		&rec.Name,
		&rec.Email,
		&rec.PasswordHash,
		&rec.Role,
		&rec.JobTitle,
		&rec.Timezone,
		&rec.IsActive,
	)
	if err == sql.ErrNoRows {
		return AuthUserRecord{}, ErrUserNotFound
	}
	return rec, err
}

func (m *PostgresAuthModel) UpdateLastLoginIP(userID, ip string) {
	_, _ = m.db.Exec(`UPDATE users SET last_login_ip = $1 WHERE id::text = $2`, ip, userID)
}

func (m *PostgresAuthModel) IsDisposableBlockingEnabled() bool {
	var val string
	if err := m.db.QueryRow(`SELECT setting_value FROM system_settings WHERE setting_key = 'block_disposable_email'`).Scan(&val); err != nil {
		return true
	}
	return !strings.EqualFold(val, "false")
}

func (m *PostgresAuthModel) RecordBlockedAttempt(ip, reason string) {
	_, _ = m.db.Exec(`
		INSERT INTO blocked_ips (ip_address, reason, attempts)
		VALUES ($1, $2, 1)
		ON CONFLICT (ip_address) DO UPDATE
		SET attempts = blocked_ips.attempts + 1,
		    reason = EXCLUDED.reason,
		    blocked_at = NOW()
	`, ip, reason)
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (action, target_type, target_id, reason, severity)
		VALUES ('BLOCK_DISPOSABLE_SIGNUP', 'security', $1, $2, 'warning')
	`, ip, reason)
}

func (m *PostgresAuthModel) CreateWorkspaceAndUser(input RegisterUserInput) (AuthUserRecord, error) {
	tx, err := m.db.Begin()
	if err != nil {
		return AuthUserRecord{}, err
	}
	defer func() {
		_ = tx.Rollback()
	}()

	var exists int
	if err := tx.QueryRow(`SELECT COUNT(*) FROM users WHERE LOWER(email) = LOWER($1)`, input.Email).Scan(&exists); err != nil {
		return AuthUserRecord{}, err
	}
	if exists > 0 {
		return AuthUserRecord{}, ErrEmailAlreadyInUse
	}

	var monthlyLimit int
	if err := tx.QueryRow(`SELECT monthly_minutes FROM plans WHERE id = 'free'`).Scan(&monthlyLimit); err != nil {
		monthlyLimit = 120
	}

	var workspaceID string
	if err := tx.QueryRow(`
		INSERT INTO workspaces (name, plan_id, quota_minutes_limit, quota_minutes_used, status)
		VALUES ($1, 'free', $2, 0, 'active')
		RETURNING id::text
	`, input.WorkspaceName, monthlyLimit).Scan(&workspaceID); err != nil {
		return AuthUserRecord{}, err
	}

	var rec AuthUserRecord
	rec.WorkspaceID = workspaceID
	rec.WorkspaceName = input.WorkspaceName
	rec.IsActive = true

	clientIP := input.ClientIP
	if clientIP == "" {
		clientIP = "127.0.0.1"
	}

	if err := tx.QueryRow(`
		INSERT INTO users (workspace_id, name, email, password_hash, role, job_title, timezone, is_workspace_owner, last_login_ip, is_active)
		VALUES ($1::uuid, $2, LOWER($3), $4, 'admin', 'Workspace Owner', 'Asia/Jakarta', TRUE, $5, TRUE)
		RETURNING id::text, name, email, role, job_title, timezone
	`, workspaceID, input.FullName, input.Email, input.PasswordHash, clientIP).Scan(
		&rec.ID,
		&rec.Name,
		&rec.Email,
		&rec.Role,
		&rec.JobTitle,
		&rec.Timezone,
	); err != nil {
		return AuthUserRecord{}, err
	}

	for _, prov := range config.DefaultProviders {
		if _, err := tx.Exec(`
			INSERT INTO integrations (workspace_id, provider, category, is_connected, auto_sync)
			VALUES ($1::uuid, $2, $3, FALSE, FALSE)
		`, workspaceID, prov.Provider, prov.Category); err != nil {
			return AuthUserRecord{}, err
		}
	}

	_, _ = tx.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'REGISTER_WORKSPACE', 'workspace', $2, $3, 'info')
	`, rec.ID, workspaceID, "Workspace baru "+input.WorkspaceName+" terdaftar")

	if err := tx.Commit(); err != nil {
		return AuthUserRecord{}, err
	}

	return rec, nil
}
