package auth

import (
	"database/sql"
	"errors"
	"strings"
)

var (
	ErrUserNotFound      = errors.New("akun tidak ditemukan")
	ErrEmailAlreadyInUse = errors.New("email sudah terdaftar")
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
}

// RegisterUserInput carries validated data for creating a new workspace and user account.
type RegisterUserInput struct {
	FullName      string
	Email         string
	PasswordHash  string
	WorkspaceName string
}

// AuthRepository defines the persistence boundary for authentication (DIP).
type AuthRepository interface {
	FindByEmail(email string) (AuthUserRecord, error)
	FindByID(userID string) (AuthUserRecord, error)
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
		SELECT u.id::text, u.workspace_id::text, w.name, u.name, u.email, u.password_hash, u.role, u.job_title, u.timezone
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
	)
	if err == sql.ErrNoRows {
		return AuthUserRecord{}, ErrUserNotFound
	}
	return rec, err
}

func (m *PostgresAuthModel) FindByID(userID string) (AuthUserRecord, error) {
	var rec AuthUserRecord
	err := m.db.QueryRow(`
		SELECT u.id::text, u.workspace_id::text, w.name, u.name, u.email, u.password_hash, u.role, u.job_title, u.timezone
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
	)
	if err == sql.ErrNoRows {
		return AuthUserRecord{}, ErrUserNotFound
	}
	return rec, err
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

	var workspaceID string
	if err := tx.QueryRow(`
		INSERT INTO workspaces (name, plan_id, quota_minutes_limit, quota_minutes_used, status)
		VALUES ($1, 'free', 120, 0, 'active')
		RETURNING id::text
	`, input.WorkspaceName).Scan(&workspaceID); err != nil {
		return AuthUserRecord{}, err
	}

	var rec AuthUserRecord
	rec.WorkspaceID = workspaceID
	rec.WorkspaceName = input.WorkspaceName

	if err := tx.QueryRow(`
		INSERT INTO users (workspace_id, name, email, password_hash, role, job_title, timezone)
		VALUES ($1::uuid, $2, LOWER($3), $4, 'admin', 'Workspace Owner', 'Asia/Jakarta')
		RETURNING id::text, name, email, role, job_title, timezone
	`, workspaceID, input.FullName, input.Email, input.PasswordHash).Scan(
		&rec.ID,
		&rec.Name,
		&rec.Email,
		&rec.Role,
		&rec.JobTitle,
		&rec.Timezone,
	); err != nil {
		return AuthUserRecord{}, err
	}

	if err := tx.Commit(); err != nil {
		return AuthUserRecord{}, err
	}

	return rec, nil
}
