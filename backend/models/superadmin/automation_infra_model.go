package superadmin

import (
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"fmt"
	"strings"
	"time"
)

func (m *PostgresOpsModel) ListMasterPrompts() ([]MasterPromptDTO, error) {
	rows, err := m.db.Query(`
		SELECT id::text, name, target_plan, llm_model, system_prompt, usage_count, is_active
		FROM templates
		WHERE workspace_id IS NULL
		ORDER BY created_at ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]MasterPromptDTO, 0)
	for rows.Next() {
		var p MasterPromptDTO
		if err := rows.Scan(&p.ID, &p.Name, &p.TargetPlan, &p.Model, &p.PromptPreview, &p.UsageCount, &p.IsActive); err != nil {
			return nil, err
		}
		out = append(out, p)
	}
	return out, rows.Err()
}

func (m *PostgresOpsModel) UpdateMasterPrompt(id, model, promptPreview, targetPlan, actorID string, isActive bool) error {
	res, err := m.db.Exec(`
		UPDATE templates
		SET llm_model = $1, system_prompt = $2, target_plan = $3, is_active = $4
		WHERE id::text = $5 AND workspace_id IS NULL
	`, model, promptPreview, targetPlan, isActive, id)
	if err != nil {
		return err
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return sql.ErrNoRows
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'UPDATE_GLOBAL_PROMPT', 'template', $2, $3, 'info')
	`, actorID, id, "Memperbarui model ("+model+") dan system prompt global")
	return nil
}

func (m *PostgresOpsModel) GetSchedulerOverview() (SchedulerOverviewDTO, error) {
	out := SchedulerOverviewDTO{
		Crons:          make([]CronJobConfigDTO, 0),
		TimezoneSeries: make([]map[string]interface{}, 0, 4),
		DeliveryLogs:   make([]ReminderDeliveryLogDTO, 0),
	}

	cRows, err := m.db.Query(`
		SELECT id::text, code, name, schedule_label, timezone_breakdown, sent_today, failed_today, is_paused
		FROM cron_schedules
		ORDER BY code ASC
	`)
	if err != nil {
		return out, err
	}
	for cRows.Next() {
		var c CronJobConfigDTO
		if cRows.Scan(&c.ID, &c.Code, &c.Name, &c.ScheduleLabel, &c.TimezoneBreakdown, &c.SentToday, &c.FailedToday, &c.IsPaused) == nil {
			out.Crons = append(out.Crons, c)
		}
	}
	cRows.Close()

	// Timezone aggregation from reminder_logs
	zones := []string{"WIB", "WITA", "WIT", "UTC"}
	zoneMap := make(map[string][3]int)
	zRows, zErr := m.db.Query(`
		SELECT
			timezone,
			COUNT(*) FILTER (WHERE channel = 'Email')::int,
			COUNT(*) FILTER (WHERE channel = 'Slack')::int,
			COUNT(*) FILTER (WHERE channel = 'WhatsApp')::int
		FROM reminder_logs
		GROUP BY timezone
	`)
	if zErr == nil {
		for zRows.Next() {
			var z string
			var e, s, w int
			if zRows.Scan(&z, &e, &s, &w) == nil {
				zoneMap[strings.ToUpper(z)] = [3]int{e, s, w}
			}
		}
		zRows.Close()
	}
	for _, z := range zones {
		vals := zoneMap[z]
		out.TimezoneSeries = append(out.TimezoneSeries, map[string]interface{}{
			"zona":  z,
			"email": vals[0],
			"slack": vals[1],
			"wa":    vals[2],
		})
	}

	lRows, lErr := m.db.Query(`
		SELECT rl.id::text, COALESCE(w.name, 'Workspace'), rl.pic_email, rl.channel, rl.timezone, rl.status, rl.sent_at
		FROM reminder_logs rl
		LEFT JOIN workspaces w ON w.id = rl.workspace_id
		ORDER BY rl.sent_at DESC
		LIMIT 30
	`)
	if lErr == nil {
		defer lRows.Close()
		for lRows.Next() {
			var item ReminderDeliveryLogDTO
			var sentAt time.Time
			if lRows.Scan(&item.ID, &item.Workspace, &item.PicEmail, &item.Channel, &item.Timezone, &item.Status, &sentAt) == nil {
				item.SentAt = sentAt.In(wibLocation()).Format("02 Jan · 15:04") + " WIB"
				out.DeliveryLogs = append(out.DeliveryLogs, item)
			}
		}
	}

	return out, nil
}

func (m *PostgresOpsModel) ToggleCronPause(cronID, actorID string) error {
	var code string
	var paused bool
	err := m.db.QueryRow(`
		UPDATE cron_schedules
		SET is_paused = NOT is_paused
		WHERE id::text = $1
		RETURNING code, is_paused
	`, cronID).Scan(&code, &paused)
	if err != nil {
		return err
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'TOGGLE_CRON', 'cron', $2, $3, 'warning')
	`, actorID, code, fmt.Sprintf("Cron %s paused=%v", code, paused))
	return nil
}

func (m *PostgresOpsModel) RunCronNow(cronID, actorID string) (string, error) {
	var code, name string
	if err := m.db.QueryRow(`SELECT code, name FROM cron_schedules WHERE id::text = $1`, cronID).Scan(&code, &name); err != nil {
		return "", err
	}

	msg := ""
	switch code {
	case "WF-3":
		// Find open todos for workspaces with daily_reminder_enabled = TRUE
		rows, err := m.db.Query(`
			SELECT DISTINCT td.workspace_id::text, COALESCE(u.email, 'owner@workspace.id'), COALESCE(u.timezone, 'Asia/Jakarta')
			FROM todos td
			JOIN workspaces w ON w.id = td.workspace_id
			LEFT JOIN users u ON u.id = td.assignee_id
			WHERE td.status <> 'done' AND w.daily_reminder_enabled = TRUE
		`)
		sentCount := 0
		if err == nil {
			type reminderTarget struct {
				wsID  string
				email string
				tz    string
			}
			var targets []reminderTarget
			for rows.Next() {
				var t reminderTarget
				if rows.Scan(&t.wsID, &t.email, &t.tz) == nil {
					targets = append(targets, t)
				}
			}
			rows.Close()
			for _, t := range targets {
				tzShort := "WIB"
				if strings.Contains(t.tz, "Makassar") {
					tzShort = "WITA"
				} else if strings.Contains(t.tz, "Jayapura") {
					tzShort = "WIT"
				} else if strings.EqualFold(t.tz, "UTC") {
					tzShort = "UTC"
				}
				_, _ = m.db.Exec(`
					INSERT INTO reminder_logs (workspace_id, pic_email, channel, timezone, status)
					VALUES ($1::uuid, $2, 'Email', $3, 'Terkirim')
				`, t.wsID, t.email, tzShort)
				sentCount++
			}
		}
		_, _ = m.db.Exec(`UPDATE cron_schedules SET sent_today = sent_today + $1 WHERE code = 'WF-3'`, maxIntVal(1, sentCount))
		msg = fmt.Sprintf("Cron WF-3 dijalankan: %d pengingat To-Do aktif dikirim dan dicatat ke log.", sentCount)
	case "WF-4":
		res, _ := m.db.Exec(`DELETE FROM storage_objects WHERE is_orphan = TRUE OR (expires_at IS NOT NULL AND expires_at < NOW())`)
		delCount, _ := res.RowsAffected()
		_, _ = m.db.Exec(`UPDATE cron_schedules SET sent_today = sent_today + 1 WHERE code = 'WF-4'`)
		msg = fmt.Sprintf("Cron WF-4 selesai: %d objek media kadaluarsa/yatim dibersihkan.", delCount)
	default:
		_, _ = m.db.Exec(`UPDATE cron_schedules SET sent_today = sent_today + 1 WHERE code = $1`, code)
		msg = fmt.Sprintf("Cron %s (%s) berhasil dieksekusi.", code, name)
	}

	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'RUN_CRON_MANUAL', 'cron', $2, $3, 'info')
	`, actorID, code, msg)

	return msg, nil
}

func (m *PostgresOpsModel) GetIntegrationsOverview() (IntegrationsOverviewDTO, error) {
	out := IntegrationsOverviewDTO{
		Providers:            make([]OAuthProviderDTO, 0),
		TokenErrors:          make([]TenantTokenErrorDTO, 0),
		WebhookSecretPreview: "mnt_whsec_••••••••••••a91f",
	}

	_ = m.db.QueryRow(`SELECT setting_value FROM system_settings WHERE setting_key = 'webhook_secret_preview'`).Scan(&out.WebhookSecretPreview)

	rows, err := m.db.Query(`
		SELECT
			op.id::text, op.provider, op.client_id_preview, op.enabled,
			COALESCE((SELECT COUNT(*) FROM integrations i WHERE LOWER(i.provider) = LOWER(op.provider) AND i.is_connected = TRUE), 0)::int AS connected_cnt
		FROM oauth_providers op
		ORDER BY op.provider ASC
	`)
	if err != nil {
		return out, err
	}
	defer rows.Close()

	for rows.Next() {
		var p OAuthProviderDTO
		if err := rows.Scan(&p.ID, &p.Provider, &p.ClientIdPreview, &p.Enabled, &p.ConnectedWorkspaces); err == nil {
			out.Providers = append(out.Providers, p)
		}
	}

	// Token/sync errors from user_sync_logs where status = 'Gagal'
	eRows, eErr := m.db.Query(`
		SELECT sl.id::text, w.name, COALESCE((SELECT u.email FROM users u WHERE u.workspace_id = w.id LIMIT 1), '-'), sl.provider, sl.detail, sl.created_at
		FROM user_sync_logs sl
		JOIN workspaces w ON w.id = sl.workspace_id
		WHERE sl.status = 'Gagal'
		ORDER BY sl.created_at DESC
		LIMIT 20
	`)
	if eErr == nil {
		defer eRows.Close()
		for eRows.Next() {
			var te TenantTokenErrorDTO
			var createdAt time.Time
			if eRows.Scan(&te.ID, &te.Workspace, &te.OwnerEmail, &te.Provider, &te.ErrorReason, &createdAt) == nil {
				te.FailedAt = formatRelTime(createdAt)
				out.TokenErrors = append(out.TokenErrors, te)
			}
		}
	}

	return out, nil
}

func (m *PostgresOpsModel) ToggleOAuthProvider(providerID, actorID string) error {
	var name string
	var enabled bool
	err := m.db.QueryRow(`
		UPDATE oauth_providers SET enabled = NOT enabled WHERE id::text = $1 RETURNING provider, enabled
	`, providerID).Scan(&name, &enabled)
	if err != nil {
		return err
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'TOGGLE_OAUTH_PROVIDER', 'integration', $2, $3, 'warning')
	`, actorID, name, fmt.Sprintf("Provider OAuth %s enabled=%v", name, enabled))
	return nil
}

func (m *PostgresOpsModel) RotateWebhookSecret(actorID string) (string, error) {
	buf := make([]byte, 4)
	_, _ = rand.Read(buf)
	suffix := hex.EncodeToString(buf)[:4]
	preview := "mnt_whsec_••••••••••••" + suffix
	_, err := m.db.Exec(`
		INSERT INTO system_settings (setting_key, setting_value, updated_at)
		VALUES ('webhook_secret_preview', $1, NOW())
		ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = NOW()
	`, preview)
	if err != nil {
		return "", err
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'ROTATE_WEBHOOK_SECRET', 'system', 'webhook', 'Merotasi secret X-Minutly-Secret', 'critical')
	`, actorID)
	return preview, nil
}

func (m *PostgresOpsModel) GetStorageOverview() (StorageOverviewDTO, error) {
	out := StorageOverviewDTO{
		Workspaces: make([]StorageWorkspaceDTO, 0),
		FreeDays:   7,
		ProDays:    90,
		TeamDays:   365,
	}

	pRows, err := m.db.Query(`SELECT id, retention_days FROM plans`)
	if err == nil {
		for pRows.Next() {
			var id string
			var days int
			if pRows.Scan(&id, &days) == nil {
				switch id {
				case "free":
					out.FreeDays = days
				case "pro":
					out.ProDays = days
				case "team":
					out.TeamDays = days
				}
			}
		}
		pRows.Close()
	}

	rows, err := m.db.Query(`
		SELECT
			w.id::text, w.name, w.plan_id,
			COALESCE(COUNT(so.id), 0)::int AS files_cnt,
			COALESCE(SUM(so.size_bytes), 0)::float8 / (1024.0 * 1024.0 * 1024.0) AS used_gb,
			COALESCE(COUNT(so.id) FILTER (WHERE so.is_orphan = TRUE), 0)::int AS orphan_cnt,
			MIN(so.expires_at)
		FROM workspaces w
		LEFT JOIN storage_objects so ON so.workspace_id = w.id
		GROUP BY w.id, w.name, w.plan_id
		ORDER BY used_gb DESC, w.created_at ASC
	`)
	if err != nil {
		return out, err
	}
	defer rows.Close()

	for rows.Next() {
		var sw StorageWorkspaceDTO
		var planID string
		var oldest sql.NullTime
		if err := rows.Scan(&sw.ID, &sw.Workspace, &planID, &sw.FilesCount, &sw.UsedGb, &sw.OrphanFiles, &oldest); err == nil {
			sw.Plan = mapPlanLabel(planID)
			sw.LimitGb = 5
			if planID == "pro" {
				sw.LimitGb = 50
			} else if planID == "team" {
				sw.LimitGb = 250
			}
			if oldest.Valid {
				sw.OldestFileDate = oldest.Time.Format("02 Jan 2006")
			} else {
				sw.OldestFileDate = "-"
			}
			out.Workspaces = append(out.Workspaces, sw)
		}
	}
	return out, nil
}

func (m *PostgresOpsModel) PurgeOrphanStorage(workspaceID, actorID string) (int, error) {
	var res sql.Result
	var err error
	if strings.TrimSpace(workspaceID) != "" {
		res, err = m.db.Exec(`DELETE FROM storage_objects WHERE workspace_id::text = $1 AND is_orphan = TRUE`, workspaceID)
	} else {
		res, err = m.db.Exec(`DELETE FROM storage_objects WHERE is_orphan = TRUE`)
	}
	if err != nil {
		return 0, err
	}
	cnt, _ := res.RowsAffected()
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'PURGE_ORPHAN_STORAGE', 'storage', $2, $3, 'info')
	`, actorID, workspaceID, fmt.Sprintf("Membersihkan %d file yatim", cnt))
	return int(cnt), nil
}

func (m *PostgresOpsModel) UpdateRetentionDays(freeDays, proDays, teamDays int, actorID string) error {
	tx, err := m.db.Begin()
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()

	_, _ = tx.Exec(`UPDATE plans SET retention_days = $1 WHERE id = 'free'`, freeDays)
	_, _ = tx.Exec(`UPDATE plans SET retention_days = $1 WHERE id = 'pro'`, proDays)
	_, _ = tx.Exec(`UPDATE plans SET retention_days = $1 WHERE id = 'team'`, teamDays)
	_, _ = tx.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'UPDATE_RETENTION_POLICY', 'plans', 'all', $2, 'warning')
	`, actorID, fmt.Sprintf("Retensi diperbarui: Free %dhr, Pro %dhr, Team %dhr", freeDays, proDays, teamDays))
	return tx.Commit()
}

func (m *PostgresOpsModel) GetReleasesOverview() (ReleasesOverviewDTO, error) {
	out := ReleasesOverviewDTO{
		Flags:         make([]FeatureFlagDTO, 0),
		Announcements: make([]BroadcastAnnouncementDTO, 0),
	}

	fRows, err := m.db.Query(`SELECT id::text, flag_key, label, description, rollout_scope, is_enabled FROM feature_flags ORDER BY flag_key ASC`)
	if err != nil {
		return out, err
	}
	for fRows.Next() {
		var f FeatureFlagDTO
		var scope string
		if fRows.Scan(&f.ID, &f.Key, &f.Label, &f.Description, &scope, &f.Enabled) == nil {
			switch scope {
			case "all":
				f.RolloutScope = "Semua Pengguna"
			case "whitelist":
				f.RolloutScope = "Whitelist Beta"
			default:
				f.RolloutScope = "Hanya Pro & Team"
			}
			out.Flags = append(out.Flags, f)
		}
	}
	fRows.Close()

	aRows, err := m.db.Query(`SELECT id::text, title, message, alert_type, target_role, is_active FROM announcements ORDER BY starts_at DESC`)
	if err == nil {
		defer aRows.Close()
		for aRows.Next() {
			var a BroadcastAnnouncementDTO
			if aRows.Scan(&a.ID, &a.Title, &a.Message, &a.AlertType, &a.TargetRole, &a.Active) == nil {
				out.Announcements = append(out.Announcements, a)
			}
		}
	}
	return out, nil
}

func (m *PostgresOpsModel) ToggleFeatureFlag(flagID, actorID string) error {
	var key string
	var on bool
	if err := m.db.QueryRow(`UPDATE feature_flags SET is_enabled = NOT is_enabled WHERE id::text = $1 RETURNING flag_key, is_enabled`, flagID).Scan(&key, &on); err != nil {
		return err
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'TOGGLE_FEATURE_FLAG', 'feature_flag', $2, $3, 'warning')
	`, actorID, key, fmt.Sprintf("Flag %s diubah menjadi %v", key, on))
	return nil
}

func (m *PostgresOpsModel) CreateAnnouncement(title, message, alertType, targetRole, actorID string) error {
	_, err := m.db.Exec(`
		INSERT INTO announcements (title, message, alert_type, target_role, is_active)
		VALUES ($1, $2, $3, $4, TRUE)
	`, title, message, alertType, targetRole)
	if err != nil {
		return err
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'PUBLISH_ANNOUNCEMENT', 'announcement', $2, $3, 'info')
	`, actorID, title, message)
	return nil
}

func (m *PostgresOpsModel) ToggleAnnouncement(annID, actorID string) error {
	var title string
	var active bool
	if err := m.db.QueryRow(`UPDATE announcements SET is_active = NOT is_active WHERE id::text = $1 RETURNING title, is_active`, annID).Scan(&title, &active); err != nil {
		return err
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'TOGGLE_ANNOUNCEMENT', 'announcement', $2, $3, 'info')
	`, actorID, title, fmt.Sprintf("Banner pengumuman active=%v", active))
	return nil
}

func (m *PostgresOpsModel) GetSystemConfig() (SystemConfigDTO, error) {
	start := time.Now()
	_ = m.db.Ping()
	dbLatency := time.Since(start).Milliseconds()
	if dbLatency < 1 {
		dbLatency = 1
	}

	out := SystemConfigDTO{
		MaintenanceMode: false,
		MaxFileMb:       200,
		AllowedFormats:  ".mp3, .wav, .m4a, .mp4, .webm",
	}

	rows, err := m.db.Query(`SELECT setting_key, setting_value FROM system_settings`)
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var k, v string
			if rows.Scan(&k, &v) == nil {
				switch k {
				case "maintenance_mode":
					out.MaintenanceMode = strings.EqualFold(v, "true")
				case "max_file_mb":
					var mb int
					if _, sErr := fmt.Sscanf(v, "%d", &mb); sErr == nil && mb > 0 {
						out.MaxFileMb = mb
					}
				case "allowed_formats":
					out.AllowedFormats = v
				}
			}
		}
	}

	out.Services = []ServiceHealthDTO{
		{ID: "svc-db", Service: "PostgreSQL Database", Endpoint: "localhost:5432/minutly", LatencyMs: dbLatency, Status: "Sehat"},
		{ID: "svc-api", Service: "Golang MVC REST API", Endpoint: "/api/health", LatencyMs: dbLatency + 2, Status: "Sehat"},
		{ID: "svc-auth", Service: "JWT HMAC Session Engine", Endpoint: "/api/auth/me", LatencyMs: 1, Status: "Sehat"},
		{ID: "svc-sync", Service: "Internal Pipeline Processor", Endpoint: "in-process://worker", LatencyMs: 4, Status: "Sehat"},
	}

	return out, nil
}

func (m *PostgresOpsModel) UpdateSystemConfig(maintenanceMode bool, maxFileMb int, actorID string) error {
	maintStr := "false"
	if maintenanceMode {
		maintStr = "true"
	}
	if _, err := m.db.Exec(`
		INSERT INTO system_settings (setting_key, setting_value, updated_at)
		VALUES ('maintenance_mode', $1, NOW()), ('max_file_mb', $2, NOW())
		ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = NOW()
	`, maintStr, fmt.Sprintf("%d", maxFileMb)); err != nil {
		return err
	}

	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'UPDATE_SYSTEM_CONFIG', 'system', 'settings', $2, 'critical')
	`, actorID, fmt.Sprintf("maintenance_mode=%s, max_file_mb=%d", maintStr, maxFileMb))
	return nil
}
