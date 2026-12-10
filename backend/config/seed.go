package config

import (
	"database/sql"
	"log"

	"golang.org/x/crypto/bcrypt"
)

const (
	defaultWorkspaceID = "11111111-1111-1111-1111-111111111111"
	superadminUserID   = "22222222-2222-2222-2222-222222222220"
	ownerUserID        = "22222222-2222-2222-2222-222222222221"
	memberUserID       = "22222222-2222-2222-2222-222222222222"
	defaultSeedPass    = "Minutly123!"
)

type seedAccount struct {
	id       string
	name     string
	email    string
	role     string
	jobTitle string
}

// EnsureDefaultAccounts idempotently seeds Superadmin and User accounts with real bcrypt password hashes.
func EnsureDefaultAccounts(db *sql.DB) error {
	hashBytes, err := bcrypt.GenerateFromPassword([]byte(defaultSeedPass), bcrypt.DefaultCost)
	if err != nil {
		return err
	}
	passwordHash := string(hashBytes)

	if _, err := db.Exec(`
		INSERT INTO plans (id, name, price_idr, monthly_minutes, max_file_minutes, retention_days, allow_integrations)
		VALUES
			('free', 'Starter Free', 0, 120, 30, 7, FALSE),
			('pro', 'Pro Workspace', 249000, 600, 120, 90, TRUE),
			('team', 'Team Scale', 699000, 2500, 240, 365, TRUE)
		ON CONFLICT (id) DO NOTHING
	`); err != nil {
		return err
	}

	if _, err := db.Exec(`
		INSERT INTO workspaces (id, name, plan_id, quota_minutes_limit, quota_minutes_used, status)
		VALUES ($1, 'Arkana Studio', 'pro', 600, 260, 'active')
		ON CONFLICT (id) DO NOTHING
	`, defaultWorkspaceID); err != nil {
		return err
	}

	accounts := []seedAccount{
		{
			id:       superadminUserID,
			name:     "Superadmin Minutly",
			email:    "superadmin@minutly.id",
			role:     "superadmin",
			jobTitle: "Root Platform Owner",
		},
		{
			id:       ownerUserID,
			name:     "Nadia Kusuma",
			email:    "nadia@arkana.id",
			role:     "admin",
			jobTitle: "Product Lead",
		},
		{
			id:       memberUserID,
			name:     "Rizky Pratama",
			email:    "rizky@arkana.id",
			role:     "member",
			jobTitle: "Backend Golang Engineer",
		},
	}

	for _, acc := range accounts {
		if _, err := db.Exec(`
			INSERT INTO users (id, workspace_id, name, email, password_hash, role, job_title, timezone)
			VALUES ($1, $2, $3, $4, $5, $6, $7, 'Asia/Jakarta')
			ON CONFLICT (email) DO UPDATE
			SET password_hash = CASE
				WHEN users.password_hash LIKE '$2a$12$demo_%' THEN EXCLUDED.password_hash
				ELSE users.password_hash
			END,
			role = EXCLUDED.role,
			job_title = EXCLUDED.job_title
		`, acc.id, defaultWorkspaceID, acc.name, acc.email, passwordHash, acc.role, acc.jobTitle); err != nil {
			return err
		}
	}

	if _, err := db.Exec(`
		INSERT INTO admin_roles (id, user_id, admin_role, permissions_json, two_factor_enabled)
		VALUES (
			'33333333-3333-3333-3333-333333333331',
			$1,
			'root_owner',
			'{"all": true}'::jsonb,
			TRUE
		)
		ON CONFLICT (id) DO NOTHING
	`, superadminUserID); err != nil {
		return err
	}

	log.Println("Seed akun default Superadmin (superadmin@minutly.id) & User (nadia@arkana.id) siap")
	return nil
}
