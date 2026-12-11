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
	id      string
	name    string
	email   string
	role    string
	job     string
	isOwner bool
}

// DefaultProviders lists global OAuth/integration providers initialized per workspace.
var DefaultProviders = []struct {
	Provider string
	Category string
	ClientID string
}{
	{Provider: "Notion", Category: "Dokumentasi", ClientID: "notion_oauth_••••8f12"},
	{Provider: "Google Docs & Drive", Category: "Dokumentasi", ClientID: "gdocs_oauth_••••4c91"},
	{Provider: "Slack", Category: "Notifikasi", ClientID: "slack_bot_••••901b"},
	{Provider: "Discord", Category: "Notifikasi", ClientID: "discord_wh_••••772a"},
	{Provider: "Trello", Category: "Project Board", ClientID: "trello_key_••••3d4e"},
	{Provider: "Linear", Category: "Project Board", ClientID: "linear_oauth_••••1a89"},
	{Provider: "WhatsApp", Category: "Notifikasi", ClientID: "wa_cloud_••••6b20"},
	{Provider: "Email", Category: "Notifikasi", ClientID: "smtp_relay_••••2c44"},
}

// EnsureDefaultAccounts idempotently migrates schema additions and seeds baseline configuration.
func EnsureDefaultAccounts(db *sql.DB) error {
	if err := runSchemaMigrations(db); err != nil {
		return err
	}

	hashBytes, err := bcrypt.GenerateFromPassword([]byte(defaultSeedPass), bcrypt.DefaultCost)
	if err != nil {
		return err
	}
	passwordHash := string(hashBytes)

	if err := seedPlansAndWorkspace(db); err != nil {
		return err
	}
	if err := seedStagingAccounts(db, passwordHash); err != nil {
		return err
	}
	if err := seedGlobalConfig(db); err != nil {
		return err
	}
	if err := seedWorkspaceIntegrations(db, defaultWorkspaceID); err != nil {
		return err
	}

	// Sinkronkan quota_minutes_used agar selalu mencerminkan total durasi riil rapat di PostgreSQL
	if _, err := db.Exec(`
		UPDATE workspaces w
		SET quota_minutes_used = COALESCE((
			SELECT SUM(GREATEST(1, CEIL(m.duration_sec / 60.0)))::int
			FROM meetings m
			WHERE m.workspace_id = w.id
		), 0)
	`); err != nil {
		return err
	}

	log.Println("Migrasi skema & seed konfigurasi sistem Minutly (tanpa data palsu) siap")
	return nil
}

func runSchemaMigrations(db *sql.DB) error {
	statements := []string{
		`ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS daily_reminder_enabled BOOLEAN NOT NULL DEFAULT TRUE`,
		`ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS reminder_time TEXT NOT NULL DEFAULT '08:00'`,
		`ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS auto_sync_on_complete BOOLEAN NOT NULL DEFAULT FALSE`,
		`ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS google_calendar_connected BOOLEAN NOT NULL DEFAULT TRUE`,
		`ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS outlook_calendar_connected BOOLEAN NOT NULL DEFAULT FALSE`,

		`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE`,
		`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_ip TEXT NOT NULL DEFAULT '127.0.0.1'`,
		`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_workspace_owner BOOLEAN NOT NULL DEFAULT FALSE`,

		`ALTER TABLE templates ADD COLUMN IF NOT EXISTS target_plan TEXT NOT NULL DEFAULT 'Pro'`,
		`ALTER TABLE templates ADD COLUMN IF NOT EXISTS llm_model TEXT NOT NULL DEFAULT 'gemini-2.5-flash'`,

		`ALTER TABLE meetings ADD COLUMN IF NOT EXISTS participants_json JSONB NOT NULL DEFAULT '[]'::jsonb`,
		`ALTER TABLE meetings ADD COLUMN IF NOT EXISTS error_message TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE meetings ADD COLUMN IF NOT EXISTS share_enabled BOOLEAN NOT NULL DEFAULT FALSE`,
		`ALTER TABLE meetings ADD COLUMN IF NOT EXISTS share_expiry TEXT NOT NULL DEFAULT '30 Hari'`,
		`ALTER TABLE meetings ADD COLUMN IF NOT EXISTS share_show_transcript BOOLEAN NOT NULL DEFAULT TRUE`,
		`ALTER TABLE meetings ADD COLUMN IF NOT EXISTS share_pin_code TEXT NOT NULL DEFAULT ''`,

		`ALTER TABLE feature_flags ADD COLUMN IF NOT EXISTS label TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE feature_flags ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT ''`,

		`ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS job_ref TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS technical_trace TEXT NOT NULL DEFAULT ''`,

		`ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS severity TEXT NOT NULL DEFAULT 'info'`,
		`ALTER TABLE financial_ledger ADD COLUMN IF NOT EXISTS counterparty_name TEXT NOT NULL DEFAULT ''`,

		`CREATE TABLE IF NOT EXISTS coupons (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			code TEXT NOT NULL UNIQUE,
			discount_percent INTEGER NOT NULL CHECK (discount_percent BETWEEN 1 AND 100),
			max_uses INTEGER NOT NULL DEFAULT 100,
			used_count INTEGER NOT NULL DEFAULT 0,
			status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired')),
			created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
		)`,
		`CREATE TABLE IF NOT EXISTS system_settings (
			setting_key TEXT PRIMARY KEY,
			setting_value TEXT NOT NULL,
			updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
		)`,
		`CREATE TABLE IF NOT EXISTS cron_schedules (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			code TEXT NOT NULL UNIQUE,
			name TEXT NOT NULL,
			schedule_label TEXT NOT NULL,
			timezone_breakdown TEXT NOT NULL DEFAULT '',
			sent_today INTEGER NOT NULL DEFAULT 0,
			failed_today INTEGER NOT NULL DEFAULT 0,
			is_paused BOOLEAN NOT NULL DEFAULT FALSE
		)`,
		`CREATE TABLE IF NOT EXISTS reminder_logs (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
			pic_email TEXT NOT NULL,
			channel TEXT NOT NULL,
			timezone TEXT NOT NULL DEFAULT 'WIB',
			status TEXT NOT NULL DEFAULT 'Terkirim',
			sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
		)`,
		`CREATE TABLE IF NOT EXISTS oauth_providers (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			provider TEXT NOT NULL UNIQUE,
			client_id_preview TEXT NOT NULL,
			enabled BOOLEAN NOT NULL DEFAULT TRUE
		)`,
		`CREATE TABLE IF NOT EXISTS blocked_ips (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			ip_address TEXT NOT NULL UNIQUE,
			reason TEXT NOT NULL,
			attempts INTEGER NOT NULL DEFAULT 1,
			blocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
		)`,
		`CREATE TABLE IF NOT EXISTS user_sync_logs (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
			meeting_id UUID REFERENCES meetings(id) ON DELETE SET NULL,
			meeting_title TEXT NOT NULL,
			workflow TEXT NOT NULL,
			provider TEXT NOT NULL,
			status TEXT NOT NULL,
			detail TEXT NOT NULL,
			created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
		)`,
		`CREATE TABLE IF NOT EXISTS quota_requests (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
			requested_minutes INTEGER NOT NULL CHECK (requested_minutes > 0),
			reason TEXT NOT NULL,
			status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
			created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
		)`,
		`CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email))`,
		`CREATE INDEX IF NOT EXISTS idx_users_workspace_role ON users(workspace_id, is_active, role, created_at)`,
		`CREATE INDEX IF NOT EXISTS idx_workspaces_created ON workspaces(created_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_workspaces_plan_status ON workspaces(plan_id, status)`,
		`CREATE INDEX IF NOT EXISTS idx_meetings_ws_created ON meetings(workspace_id, created_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_meetings_ws_status ON meetings(workspace_id, status)`,
		`CREATE INDEX IF NOT EXISTS idx_meetings_ws_folder ON meetings(workspace_id, folder)`,
		`CREATE INDEX IF NOT EXISTS idx_transcript_segments_meeting_start ON transcript_segments(meeting_id, start_sec ASC)`,
		`CREATE INDEX IF NOT EXISTS idx_meeting_comments_meeting_created ON meeting_comments(meeting_id, created_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_todos_ws_created ON todos(workspace_id, created_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_todos_ws_status_due ON todos(workspace_id, status, due_date)`,
		`CREATE INDEX IF NOT EXISTS idx_todos_assignee_status ON todos(assignee_id, status)`,
		`CREATE INDEX IF NOT EXISTS idx_calendar_events_ws_starts ON calendar_events(workspace_id, starts_at ASC)`,
		`CREATE INDEX IF NOT EXISTS idx_integrations_ws_conn ON integrations(workspace_id, is_connected, provider)`,
		`CREATE INDEX IF NOT EXISTS idx_templates_ws_active ON templates(workspace_id, is_active, usage_count DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_job_logs_status_created ON job_logs(status, created_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_job_logs_meeting ON job_logs(meeting_id)`,
		`CREATE INDEX IF NOT EXISTS idx_financial_ledger_recorded ON financial_ledger(recorded_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_financial_ledger_type_recorded ON financial_ledger(entry_type, recorded_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_financial_ledger_ws_type_status ON financial_ledger(workspace_id, entry_type, status)`,
		`CREATE INDEX IF NOT EXISTS idx_storage_objects_ws_orphan ON storage_objects(workspace_id, is_orphan)`,
		`CREATE INDEX IF NOT EXISTS idx_support_tickets_status_created ON support_tickets(status, created_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_support_tickets_ws_created ON support_tickets(workspace_id, created_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_audit_logs_severity_created ON audit_logs(severity, created_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_created ON audit_logs(actor_id, created_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_audit_logs_target_created ON audit_logs(target_id, created_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_reminder_logs_sent ON reminder_logs(sent_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_quota_requests_status_created ON quota_requests(status, created_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_quota_requests_ws_created ON quota_requests(workspace_id, created_at DESC)`,
		`CREATE INDEX IF NOT EXISTS idx_announcements_active_starts ON announcements(is_active, starts_at DESC)`,
	}

	for _, stmt := range statements {
		if _, err := db.Exec(stmt); err != nil {
			return err
		}
	}
	return nil
}

func seedPlansAndWorkspace(db *sql.DB) error {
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
		VALUES ($1, 'Arkana Studio', 'pro', 600, 0, 'active')
		ON CONFLICT (id) DO NOTHING
	`, defaultWorkspaceID); err != nil {
		return err
	}

	return nil
}

func seedStagingAccounts(db *sql.DB, passwordHash string) error {
	accounts := []seedAccount{
		{
			id:      superadminUserID,
			name:    "Superadmin Minutly",
			email:   "superadmin@minutly.id",
			role:    "superadmin",
			job:     "Root Platform Owner",
			isOwner: false,
		},
		{
			id:      ownerUserID,
			name:    "Nadia Kusuma",
			email:   "nadia@arkana.id",
			role:    "admin",
			job:     "Product Lead",
			isOwner: true,
		},
		{
			id:      memberUserID,
			name:    "Rizky Pratama",
			email:   "rizky@arkana.id",
			role:    "member",
			job:     "Backend Golang Engineer",
			isOwner: false,
		},
	}

	for _, acc := range accounts {
		if _, err := db.Exec(`
			INSERT INTO users (id, workspace_id, name, email, password_hash, role, job_title, timezone, is_workspace_owner, is_active)
			VALUES ($1, $2, $3, $4, $5, $6, $7, 'Asia/Jakarta', $8, TRUE)
			ON CONFLICT (email) DO UPDATE
			SET password_hash = CASE
				WHEN users.password_hash LIKE '$2a$12$demo_%' THEN EXCLUDED.password_hash
				ELSE users.password_hash
			END,
			role = EXCLUDED.role,
			job_title = EXCLUDED.job_title,
			is_workspace_owner = CASE WHEN users.is_workspace_owner THEN TRUE ELSE EXCLUDED.is_workspace_owner END
		`, acc.id, defaultWorkspaceID, acc.name, acc.email, passwordHash, acc.role, acc.job, acc.isOwner); err != nil {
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

	return nil
}

func seedGlobalConfig(db *sql.DB) error {
	// Preset Kupon Promo
	if _, err := db.Exec(`
		INSERT INTO coupons (code, discount_percent, max_uses, used_count, status)
		VALUES
			('MINUTLY25', 25, 200, 0, 'active'),
			('TEAMSCALE15', 15, 100, 0, 'active')
		ON CONFLICT (code) DO NOTHING
	`); err != nil {
		return err
	}

	// Preset Global Templates (tersinkron antara Superadmin Prompts <-> User Templates)
	globalTemplates := []struct {
		id         string
		name       string
		desc       string
		sections   string
		prompt     string
		targetPlan string
		model      string
	}{
		{
			id:         "44444444-4444-4444-4444-444444444401",
			name:       "General Meeting",
			desc:       "Format standar lintas divisi untuk ringkasan eksekutif, keputusan kunci, dan daftar tindak lanjut.",
			sections:   `["Ringkasan Eksekutif", "Keputusan Rapat", "Action Items & PIC", "Risiko & Hambatan"]`,
			prompt:     "Ekstrak ringkasan eksekutif yang padat, poin keputusan strategis, risiko/hambatan, serta Action Items lengkap dengan PIC dan tenggat waktu dalam Bahasa Indonesia profesional.",
			targetPlan: "Free",
			model:      "gemini-2.5-flash",
		},
		{
			id:         "44444444-4444-4444-4444-444444444402",
			name:       "Daily Standup / Scrum",
			desc:       "Ringkas status progres kemarin, rencana sprint hari ini, dan blocker teknis tim engineering.",
			sections:   `["Selesai Kemarin", "Fokus Hari Ini", "Blocker Teknis", "Action Items Sprint"]`,
			prompt:     "Kelompokkan hasil diskusi per anggota tim ke dalam Progres Selesai, Rencana Hari Ini, Blocker Teknis, dan buat Action Items prioritas tinggi.",
			targetPlan: "Pro",
			model:      "gemini-2.5-flash",
		},
		{
			id:         "44444444-4444-4444-4444-444444444403",
			name:       "Sales Discovery Call",
			desc:       "Identifikasi kebutuhan klien, anggaran, timeline implementasi, dan follow-up komersial.",
			sections:   `["Kebutuhan Klien", "Budget & Timeline", "Keberatan & Solusi", "Next Steps Komersial"]`,
			prompt:     "Identifikasi pain points prospek, estimasi budget, tenggat implementasi, serta komitmen tindak lanjut tim sales.",
			targetPlan: "Pro",
			model:      "gpt-4o-mini",
		},
		{
			id:         "44444444-4444-4444-4444-444444444404",
			name:       "1-on-1 Coaching",
			desc:       "Dokumentasi aspirasi karier, umpan balik dua arah, dan komitmen pengembangan individu.",
			sections:   `["Pencapaian & Refleksi", "Umpan Balik", "Target Karier", "Komitmen Tindak Lanjut"]`,
			prompt:     "Rangkum refleksi anggota tim, saran konstruktif manajer, dan langkah konkret pengembangan diri untuk 2 minggu ke depan.",
			targetPlan: "Pro",
			model:      "gemini-2.5-flash",
		},
		{
			id:         "44444444-4444-4444-4444-444444444405",
			name:       "Board & Executive Review",
			desc:       "Notulen formal tingkat direksi mencakup KPI, anggaran, serta pengesahan keputusan bisnis.",
			sections:   `["Sorotan KPI", "Keputusan Direksi", "Alokasi Anggaran", "Arahan Strategis"]`,
			prompt:     "Susun notulen eksekutif berstruktur formal dengan fokus pada pencapaian KPI kuartalan, pengesahan anggaran, dan arahan strategis lintas divisi.",
			targetPlan: "Team",
			model:      "claude-sonnet-4",
		},
	}

	for _, tpl := range globalTemplates {
		if _, err := db.Exec(`
			INSERT INTO templates (id, workspace_id, name, description, sections_json, system_prompt, target_plan, llm_model, is_active)
			VALUES ($1::uuid, NULL, $2, $3, $4::jsonb, $5, $6, $7, TRUE)
			ON CONFLICT (id) DO NOTHING
		`, tpl.id, tpl.name, tpl.desc, tpl.sections, tpl.prompt, tpl.targetPlan, tpl.model); err != nil {
			return err
		}
	}

	// Feature Flags default
	flags := []struct {
		key   string
		label string
		desc  string
		on    bool
		scope string
	}{
		{"auto_join_bot", "Kalender & Auto-Join Bot", "Izinkan bot bergabung ke Google Meet / Zoom / Teams sesuai jadwal kalender.", true, "pro_team"},
		{"ai_chat_transcript", "Asisten Tanya Jawab Transkrip AI", "Chat interaktif berbasis sitasi timestamp pada halaman detail rapat.", true, "all"},
		{"whatsapp_reminder", "Pengingat To-Do via WhatsApp & Slack", "Distribusi pengingat H-1 terjadwal untuk Action Items aktif.", true, "pro_team"},
		{"docx_custom_export", "Ekspor Notulen .DOCX & Markdown", "Unduh notulen formal dalam format Word (.docx) dan Markdown (.md).", true, "all"},
	}
	for _, f := range flags {
		if _, err := db.Exec(`
			INSERT INTO feature_flags (flag_key, label, description, is_enabled, rollout_scope)
			VALUES ($1, $2, $3, $4, $5)
			ON CONFLICT (flag_key) DO UPDATE
			SET label = CASE WHEN feature_flags.label = '' THEN EXCLUDED.label ELSE feature_flags.label END,
			    description = CASE WHEN feature_flags.description = '' THEN EXCLUDED.description ELSE feature_flags.description END
		`, f.key, f.label, f.desc, f.on, f.scope); err != nil {
			return err
		}
	}

	// Cron Schedules default
	crons := []struct {
		code  string
		name  string
		sched string
		tz    string
	}{
		{"WF-3", "Pengingat To-Do Harian Multi-Zona", "Setiap Hari 08:00 (WIB/WITA/WIT)", "Otomatis mengikuti timezone workspace"},
		{"WF-4", "Pembersihan Retensi Audio & File Yatim", "Setiap Hari 02:00 WIB", "Menghapus media audio kadaluarsa sesuai retensi paket"},
		{"BILL-01", "Siklus Reset Kuota Menit Bulanan", "Tanggal 1 Setiap Bulan · 00:00 WIB", "Menyetel ulang pemakaian bulanan seluruh tenant aktif"},
	}
	for _, cr := range crons {
		if _, err := db.Exec(`
			INSERT INTO cron_schedules (code, name, schedule_label, timezone_breakdown)
			VALUES ($1, $2, $3, $4)
			ON CONFLICT (code) DO NOTHING
		`, cr.code, cr.name, cr.sched, cr.tz); err != nil {
			return err
		}
	}

	// Global OAuth Providers
	for _, prov := range DefaultProviders {
		if _, err := db.Exec(`
			INSERT INTO oauth_providers (provider, client_id_preview, enabled)
			VALUES ($1, $2, TRUE)
			ON CONFLICT (provider) DO NOTHING
		`, prov.Provider, prov.ClientID); err != nil {
			return err
		}
	}

	// Global System Settings
	sysDefaults := map[string]string{
		"maintenance_mode":       "false",
		"max_file_mb":            "200",
		"allowed_formats":        ".mp3, .wav, .m4a, .mp4, .webm",
		"block_disposable_email": "true",
		"max_uploads_per_hour":   "15",
		"webhook_secret_preview": "mnt_whsec_••••••••••••a91f",
	}
	for k, v := range sysDefaults {
		if _, err := db.Exec(`
			INSERT INTO system_settings (setting_key, setting_value)
			VALUES ($1, $2)
			ON CONFLICT (setting_key) DO NOTHING
		`, k, v); err != nil {
			return err
		}
	}

	return nil
}

func seedWorkspaceIntegrations(db *sql.DB, workspaceID string) error {
	for _, prov := range DefaultProviders {
		if _, err := db.Exec(`
			INSERT INTO integrations (workspace_id, provider, category, is_connected, auto_sync)
			SELECT $1::uuid, $2, $3, FALSE, FALSE
			WHERE NOT EXISTS (
				SELECT 1 FROM integrations WHERE workspace_id = $1::uuid AND provider = $2
			)
		`, workspaceID, prov.Provider, prov.Category); err != nil {
			return err
		}
	}
	return nil
}
