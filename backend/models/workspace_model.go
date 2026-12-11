package models

import (
	"database/sql"
	"time"
)

type HealthStats struct {
	DatabaseStatus   string `json:"databaseStatus"`
	RedisStatus      string `json:"redisStatus"`
	DatabasePoolMode string `json:"databasePoolMode"`
	PlansCount       int    `json:"plansCount"`
	Workspaces       int    `json:"workspacesCount"`
	UsersCount       int    `json:"usersCount"`
	ServerTime       string `json:"serverTime"`
}

type PlanSummary struct {
	ID                string `json:"id"`
	Name              string `json:"name"`
	PriceIDR          int    `json:"priceIdr"`
	MonthlyMinutes    int    `json:"monthlyMinutes"`
	MaxFileMinutes    int    `json:"maxFileMinutes"`
	RetentionDays     int    `json:"retentionDays"`
	AllowIntegrations bool   `json:"allowIntegrations"`
}

type WorkspaceSummary struct {
	ID                string        `json:"id"`
	Name              string        `json:"name"`
	PlanID            string        `json:"planId"`
	QuotaMinutesLimit int           `json:"quotaMinutesLimit"`
	QuotaMinutesUsed  int           `json:"quotaMinutesUsed"`
	Status            string        `json:"status"`
	Plans             []PlanSummary `json:"plans"`
}

type UserRecord struct {
	ID          string `json:"id"`
	WorkspaceID string `json:"workspaceId"`
	Name        string `json:"name"`
	Email       string `json:"email"`
	Role        string `json:"role"`
	JobTitle    string `json:"jobTitle"`
	Timezone    string `json:"timezone"`
}

type WorkspaceModel struct {
	db *sql.DB
}

func NewWorkspaceModel(db *sql.DB) *WorkspaceModel {
	return &WorkspaceModel{db: db}
}

func (m *WorkspaceModel) CheckHealth() (HealthStats, error) {
	stats := HealthStats{
		DatabaseStatus: "connected",
		ServerTime:     time.Now().Format(time.RFC3339),
	}

	if err := m.db.Ping(); err != nil {
		stats.DatabaseStatus = "disconnected"
		return stats, err
	}

	_ = m.db.QueryRow(`SELECT COUNT(*) FROM plans`).Scan(&stats.PlansCount)
	_ = m.db.QueryRow(`SELECT COUNT(*) FROM workspaces`).Scan(&stats.Workspaces)
	_ = m.db.QueryRow(`SELECT COUNT(*) FROM users`).Scan(&stats.UsersCount)
	return stats, nil
}

func (m *WorkspaceModel) GetPrimaryWorkspace() (WorkspaceSummary, error) {
	var ws WorkspaceSummary
	err := m.db.QueryRow(`
		SELECT id::text, name, plan_id, quota_minutes_limit, quota_minutes_used, status
		FROM workspaces
		ORDER BY created_at ASC
		LIMIT 1
	`).Scan(&ws.ID, &ws.Name, &ws.PlanID, &ws.QuotaMinutesLimit, &ws.QuotaMinutesUsed, &ws.Status)
	if err != nil {
		return ws, err
	}

	rows, err := m.db.Query(`
		SELECT id, name, price_idr, monthly_minutes, max_file_minutes, retention_days, allow_integrations
		FROM plans
		ORDER BY price_idr ASC
	`)
	if err != nil {
		return ws, err
	}
	defer rows.Close()

	for rows.Next() {
		var p PlanSummary
		if scanErr := rows.Scan(&p.ID, &p.Name, &p.PriceIDR, &p.MonthlyMinutes, &p.MaxFileMinutes, &p.RetentionDays, &p.AllowIntegrations); scanErr == nil {
			ws.Plans = append(ws.Plans, p)
		}
	}

	return ws, nil
}

func (m *WorkspaceModel) FindUserByEmail(email string) (UserRecord, error) {
	var u UserRecord
	err := m.db.QueryRow(`
		SELECT id::text, workspace_id::text, name, email, role, job_title, timezone
		FROM users
		WHERE LOWER(email) = LOWER($1)
		LIMIT 1
	`, email).Scan(&u.ID, &u.WorkspaceID, &u.Name, &u.Email, &u.Role, &u.JobTitle, &u.Timezone)
	return u, err
}

func (m *WorkspaceModel) CreateUser(name, email, passwordHash string) (UserRecord, error) {
	var u UserRecord
	err := m.db.QueryRow(`
		INSERT INTO users (workspace_id, name, email, password_hash, role, job_title)
		VALUES ('11111111-1111-1111-1111-111111111111', $1, $2, $3, 'member', 'Team Member')
		RETURNING id::text, workspace_id::text, name, email, role, job_title, timezone
	`, name, email, passwordHash).Scan(&u.ID, &u.WorkspaceID, &u.Name, &u.Email, &u.Role, &u.JobTitle, &u.Timezone)
	return u, err
}
