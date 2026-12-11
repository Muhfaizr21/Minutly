package user

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"strings"
	"time"
)

// PostgresUserModel provides tenant-scoped persistence for User Workspace operations.
type PostgresUserModel struct {
	db *sql.DB
}

func NewPostgresUserModel(db *sql.DB) *PostgresUserModel {
	return &PostgresUserModel{db: db}
}

func (m *PostgresUserModel) LoadBootstrap(workspaceID, userID string, readOnly, impersonating bool) (WorkspaceBootstrapData, error) {
	var out WorkspaceBootstrapData

	// 1. Current user + workspace settings
	var planID, tzDB string
	var isOwner bool
	err := m.db.QueryRow(`
		SELECT
			u.id::text, u.name, u.email, u.role, u.job_title, u.timezone, u.default_language, u.is_workspace_owner,
			w.name, w.plan_id, w.quota_minutes_used, w.quota_minutes_limit,
			w.daily_reminder_enabled, w.reminder_time, w.auto_sync_on_complete,
			w.google_calendar_connected, w.outlook_calendar_connected
		FROM users u
		JOIN workspaces w ON w.id = u.workspace_id
		WHERE u.workspace_id::text = $1
		  AND (u.id::text = $2 OR u.is_workspace_owner = TRUE OR u.role = 'admin')
		ORDER BY CASE WHEN u.id::text = $2 THEN 0 WHEN u.is_workspace_owner THEN 1 ELSE 2 END
		LIMIT 1
	`, workspaceID, userID).Scan(
		&out.CurrentUser.ID,
		&out.Settings.FullName,
		&out.Settings.Email,
		&out.CurrentUser.Role,
		&out.Settings.JobTitle,
		&tzDB,
		&out.Settings.DefaultLanguage,
		&isOwner,
		&out.Settings.WorkspaceName,
		&planID,
		&out.QuotaUsedMinutes,
		&out.QuotaLimitMinutes,
		&out.Settings.DailyReminderEnabled,
		&out.Settings.ReminderTime,
		&out.Settings.AutoSyncOnComplete,
		&out.ConnectedCalendars.Google,
		&out.ConnectedCalendars.Outlook,
	)
	if err != nil {
		return out, err
	}

	out.CurrentUser.Name = out.Settings.FullName
	out.CurrentUser.Email = out.Settings.Email
	out.CurrentUser.IsOwner = isOwner
	out.CurrentUser.ReadOnly = readOnly
	out.CurrentUser.Impersonating = impersonating
	out.Settings.Timezone = formatTimezoneLabel(tzDB)

	// 2. Plans
	plans, err := m.loadPlans()
	if err != nil {
		return out, err
	}
	out.Plans = plans
	for _, p := range plans {
		if p.ID == planID {
			out.ActivePlan = p
			break
		}
	}
	if out.ActivePlan.ID == "" && len(plans) > 0 {
		out.ActivePlan = plans[0]
	}

	// 3. Meetings + Segments + ShareConfigs
	meetings, shareConfigs, err := m.loadMeetings(workspaceID)
	if err != nil {
		return out, err
	}
	out.Meetings = meetings
	out.ShareConfigs = shareConfigs

	// 4. Comments
	out.Comments, err = m.loadComments(workspaceID)
	if err != nil {
		return out, err
	}

	// 5. Todos
	out.Todos, err = m.loadTodos(workspaceID, out.CurrentUser.ID)
	if err != nil {
		return out, err
	}

	// 6. Templates (Preset Global + Custom Workspace)
	out.Templates, err = m.loadTemplates(workspaceID)
	if err != nil {
		return out, err
	}

	// 7. Integrations (scoped workspace + global enabled status)
	out.Integrations, err = m.loadIntegrations(workspaceID)
	if err != nil {
		return out, err
	}

	// 8. Team Members
	out.TeamMembers, err = m.loadTeamMembers(workspaceID)
	if err != nil {
		return out, err
	}

	// 9. Calendar Events
	out.CalendarEvents, err = m.loadCalendarEvents(workspaceID)
	if err != nil {
		return out, err
	}

	// 10. Sync Logs, Activities, Invoices, Announcements, FeatureFlags, SystemPolicy, QuotaRequests, SupportTickets
	out.SyncLogs, err = m.loadSyncLogs(workspaceID)
	if err != nil {
		return out, err
	}
	out.Activities, err = m.loadActivities(workspaceID)
	if err != nil {
		return out, err
	}
	out.Invoices, err = m.loadInvoices(workspaceID)
	if err != nil {
		return out, err
	}
	out.Announcements, err = m.loadAnnouncements()
	if err != nil {
		return out, err
	}
	out.FeatureFlags, err = m.loadFeatureFlags(planID)
	if err != nil {
		return out, err
	}
	out.SystemPolicy = m.loadSystemPolicy()
	out.DailyQuotaSeries = m.buildDailyQuotaSeries(workspaceID)
	out.OverviewSeries = m.buildOverviewSeries(workspaceID)
	out.QuotaRequests, _ = m.loadQuotaRequests(workspaceID)
	out.SupportTickets, _ = m.loadUserSupportTickets(workspaceID)

	return out, nil
}

func (m *PostgresUserModel) loadPlans() ([]PlanOptionDTO, error) {
	rows, err := m.db.Query(`
		SELECT id, name, price_idr, monthly_minutes, max_file_minutes, retention_days, allow_integrations
		FROM plans
		ORDER BY price_idr ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var plans []PlanOptionDTO
	for rows.Next() {
		var p PlanOptionDTO
		var allowInt bool
		if err := rows.Scan(&p.ID, &p.Name, &p.PriceIdr, &p.MonthlyMinutes, &p.MaxFileMinutes, &p.RetentionDays, &allowInt); err != nil {
			return nil, err
		}
		if p.PriceIdr == 0 {
			p.PriceLabel = "Rp 0 / bulan"
		} else {
			p.PriceLabel = formatRupiah(p.PriceIdr) + " / bulan"
		}
		intText := "Tanpa sinkronisasi eksternal"
		if allowInt {
			intText = "Integrasi Notion, Slack, Trello, Linear, WhatsApp"
		}
		p.Features = []string{
			fmt.Sprintf("%d menit transkripsi AI per bulan", p.MonthlyMinutes),
			fmt.Sprintf("Maksimal %d menit per file audio/video", p.MaxFileMinutes),
			fmt.Sprintf("Retensi penyimpanan media cloud %d hari", p.RetentionDays),
			intText,
		}
		plans = append(plans, p)
	}
	return plans, rows.Err()
}

func (m *PostgresUserModel) loadMeetings(workspaceID string) ([]MeetingDTO, map[string]ShareLinkConfigDTO, error) {
	rows, err := m.db.Query(`
		SELECT
			mt.id::text, mt.title, mt.folder, mt.tag, mt.duration_sec, mt.language,
			COALESCE(tpl.name, 'General Meeting'), mt.status, mt.sync_badge, mt.summary_md,
			mt.decisions_json::text, mt.blockers_json::text, mt.participants_json::text,
			mt.error_message, mt.share_enabled, mt.share_expiry, mt.share_show_transcript, mt.share_pin_code,
			mt.created_at
		FROM meetings mt
		LEFT JOIN templates tpl ON tpl.id = mt.template_id
		WHERE mt.workspace_id = $1::uuid
		ORDER BY mt.created_at DESC
		LIMIT 50
	`, workspaceID)
	if err != nil {
		return nil, nil, err
	}
	defer rows.Close()

	meetings := make([]MeetingDTO, 0)
	shares := make(map[string]ShareLinkConfigDTO)
	for rows.Next() {
		var item MeetingDTO
		var decisionsRaw, blockersRaw, participantsRaw, statusDB, syncDB string
		var shareCfg ShareLinkConfigDTO
		var createdAt time.Time
		if err := rows.Scan(
			&item.ID, &item.Title, &item.Folder, &item.Tag, &item.DurationSec, &item.Language,
			&item.TemplateName, &statusDB, &syncDB, &item.SummaryMd,
			&decisionsRaw, &blockersRaw, &participantsRaw,
			&item.ErrorMessage, &shareCfg.Enabled, &shareCfg.ExpiryLabel, &shareCfg.ShowTranscript, &shareCfg.PinCode,
			&createdAt,
		); err != nil {
			return nil, nil, err
		}
		item.DurationMinutes = maxInt(1, (item.DurationSec+59)/60)
		item.DateLabel = createdAt.In(wibLoc()).Format("02 Jan 2006 · 15:04") + " WIB"
		item.Status = formatMeetingStatusLabel(statusDB)
		item.SyncBadge = formatSyncBadgeLabel(syncDB)
		item.Decisions = decodeStringArray(decisionsRaw)
		item.Blockers = decodeStringArray(blockersRaw)
		item.Participants = decodeStringArray(participantsRaw)
		item.Transcript = make([]TranscriptSegmentDTO, 0)
		meetings = append(meetings, item)
		shares[item.ID] = shareCfg
	}
	if err := rows.Err(); err != nil {
		return nil, nil, err
	}

	// Load transcript segments only for the bounded bootstrap meetings slice (uses idx_transcript_segments_meeting_start)
	segRows, err := m.db.Query(`
		SELECT ts.id::text, ts.meeting_id::text, ts.speaker_label, ts.speaker_name, ts.start_sec, ts.end_sec, ts.text
		FROM transcript_segments ts
		WHERE ts.meeting_id IN (
			SELECT id FROM meetings WHERE workspace_id = $1::uuid ORDER BY created_at DESC LIMIT 50
		)
		ORDER BY ts.start_sec ASC
	`, workspaceID)
	if err == nil {
		defer segRows.Close()
		segMap := make(map[string][]TranscriptSegmentDTO)
		for segRows.Next() {
			var mid string
			var seg TranscriptSegmentDTO
			if scanErr := segRows.Scan(&seg.ID, &mid, &seg.SpeakerLabel, &seg.SpeakerName, &seg.StartSec, &seg.EndSec, &seg.Text); scanErr == nil {
				segMap[mid] = append(segMap[mid], seg)
			}
		}
		for i := range meetings {
			if segs, ok := segMap[meetings[i].ID]; ok {
				meetings[i].Transcript = segs
			}
		}
	}

	return meetings, shares, nil
}

func (m *PostgresUserModel) loadComments(workspaceID string) ([]MeetingCommentDTO, error) {
	rows, err := m.db.Query(`
		SELECT mc.id::text, mc.meeting_id::text, COALESCE(u.name, 'Anggota'), mc.timestamp_sec, mc.text, mc.created_at
		FROM meeting_comments mc
		JOIN meetings mt ON mt.id = mc.meeting_id
		LEFT JOIN users u ON u.id = mc.author_id
		WHERE mt.workspace_id = $1::uuid
		ORDER BY mc.created_at DESC
		LIMIT 100
	`, workspaceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]MeetingCommentDTO, 0)
	for rows.Next() {
		var c MeetingCommentDTO
		var ts sql.NullInt64
		var createdAt time.Time
		if err := rows.Scan(&c.ID, &c.MeetingID, &c.AuthorName, &ts, &c.Text, &createdAt); err != nil {
			return nil, err
		}
		if ts.Valid {
			v := int(ts.Int64)
			c.TimestampSec = &v
		}
		c.AuthorInitials = BuildInitials(c.AuthorName)
		c.AuthorBg = AvatarColorForSeed(c.AuthorName)
		c.CreatedAtLabel = formatRelativeTime(createdAt)
		out = append(out, c)
	}
	return out, rows.Err()
}

func (m *PostgresUserModel) loadTodos(workspaceID, currentUserID string) ([]TodoDTO, error) {
	rows, err := m.db.Query(`
		SELECT
			td.id::text, COALESCE(td.meeting_id::text, ''), COALESCE(mt.title, 'Tugas Manual Workspace'),
			td.timestamp_sec, td.title, td.description, td.category_tag,
			COALESCE(td.assignee_id::text, ''), COALESCE(NULLIF(td.assignee_name, ''), COALESCE(u.name, 'Tim')),
			td.due_date, td.priority, td.status, td.sync_status, COALESCE(td.sync_target, '')
		FROM todos td
		LEFT JOIN meetings mt ON mt.id = td.meeting_id
		LEFT JOIN users u ON u.id = td.assignee_id
		WHERE td.workspace_id = $1::uuid
		ORDER BY td.created_at DESC
		LIMIT 100
	`, workspaceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	now := time.Now().In(wibLoc())
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, wibLoc())
	out := make([]TodoDTO, 0)
	for rows.Next() {
		var td TodoDTO
		var due sql.NullTime
		var prioDB, statusDB, syncDB string
		if err := rows.Scan(
			&td.ID, &td.MeetingID, &td.MeetingTitle,
			&td.TimestampSec, &td.Title, &td.Description, &td.CategoryTag,
			&td.AssigneeID, &td.AssigneeName, &due, &prioDB, &statusDB, &syncDB, &td.SyncTarget,
		); err != nil {
			return nil, err
		}
		td.AssigneeInitials = BuildInitials(td.AssigneeName)
		td.AssigneeColor = AvatarColorForSeed(td.AssigneeName)
		td.Priority = formatTodoPriorityLabel(prioDB)
		td.Status = formatTodoStatusLabel(statusDB)
		td.SyncStatus = formatTodoSyncLabel(syncDB)
		td.IsMine = td.AssigneeID == currentUserID
		if due.Valid {
			td.DueDate = due.Time.Format("2006-01-02")
			td.DueShortLabel = formatIndonesianShortDate(due.Time)
			dueDay := time.Date(due.Time.Year(), due.Time.Month(), due.Time.Day(), 0, 0, 0, 0, wibLoc())
			td.IsOverdue = td.Status != "Done" && dueDay.Before(today)
		} else {
			td.DueDate = today.AddDate(0, 0, 3).Format("2006-01-02")
			td.DueShortLabel = formatIndonesianShortDate(today.AddDate(0, 0, 3))
		}
		out = append(out, td)
	}
	return out, rows.Err()
}

func (m *PostgresUserModel) loadTemplates(workspaceID string) ([]TemplateDTO, error) {
	rows, err := m.db.Query(`
		SELECT id::text, workspace_id IS NULL AS is_global, name, description, sections_json::text, system_prompt, usage_count
		FROM templates
		WHERE (workspace_id IS NULL AND is_active = TRUE) OR workspace_id::text = $1
		ORDER BY is_global DESC, usage_count DESC, created_at ASC
	`, workspaceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]TemplateDTO, 0)
	for rows.Next() {
		var tpl TemplateDTO
		var isGlobal bool
		var secRaw string
		if err := rows.Scan(&tpl.ID, &isGlobal, &tpl.Name, &tpl.Description, &secRaw, &tpl.AIInstruction, &tpl.UsageCount); err != nil {
			return nil, err
		}
		if isGlobal {
			tpl.Category = "Preset Global"
		} else {
			tpl.Category = "Custom Workspace"
		}
		tpl.Sections = decodeStringArray(secRaw)
		out = append(out, tpl)
	}
	return out, rows.Err()
}

func (m *PostgresUserModel) loadIntegrations(workspaceID string) ([]IntegrationDTO, error) {
	rows, err := m.db.Query(`
		SELECT
			i.id::text, i.provider, i.category, i.is_connected, i.auto_sync,
			COALESCE(i.target_config_json->>'targetLabel', ''),
			i.last_sync_at,
			COALESCE(op.enabled, TRUE) AS global_enabled
		FROM integrations i
		LEFT JOIN oauth_providers op ON LOWER(op.provider) = LOWER(i.provider)
		WHERE i.workspace_id::text = $1
		ORDER BY i.provider ASC
	`, workspaceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]IntegrationDTO, 0)
	for rows.Next() {
		var it IntegrationDTO
		var lastSync sql.NullTime
		if err := rows.Scan(
			&it.ID, &it.Provider, &it.Category, &it.IsConnected, &it.AutoSync,
			&it.TargetLabel, &lastSync, &it.GlobalEnabled,
		); err != nil {
			return nil, err
		}
		it.Description = providerDescription(it.Provider)
		if it.TargetLabel == "" {
			if it.IsConnected {
				it.TargetLabel = "Terhubung ke Workspace"
			} else {
				it.TargetLabel = "Belum terhubung"
			}
		}
		if lastSync.Valid {
			it.LastSyncAt = formatRelativeTime(lastSync.Time)
		} else {
			it.LastSyncAt = "-"
		}
		out = append(out, it)
	}
	return out, rows.Err()
}

func (m *PostgresUserModel) loadTeamMembers(workspaceID string) ([]TeamMemberDTO, error) {
	rows, err := m.db.Query(`
		SELECT
			u.id::text, u.name, u.job_title, u.email, u.role, u.is_workspace_owner, u.is_active,
			COALESCE((SELECT COUNT(*) FROM todos td WHERE td.assignee_id = u.id AND td.status <> 'done'), 0) AS open_todos,
			COALESCE((SELECT COUNT(*) FROM todos td WHERE td.assignee_id = u.id AND td.status = 'done'), 0) AS done_todos
		FROM users u
		WHERE u.workspace_id::text = $1 AND u.is_active = TRUE AND u.role <> 'superadmin'
		ORDER BY u.is_workspace_owner DESC, CASE WHEN u.role = 'admin' THEN 0 ELSE 1 END, u.created_at ASC
	`, workspaceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]TeamMemberDTO, 0)
	for rows.Next() {
		var tm TeamMemberDTO
		var roleDB string
		var isOwner, isActive bool
		if err := rows.Scan(&tm.ID, &tm.Name, &tm.Title, &tm.Email, &roleDB, &isOwner, &isActive, &tm.OpenTodos, &tm.CompletedTodos); err != nil {
			return nil, err
		}
		tm.Initials = BuildInitials(tm.Name)
		tm.AvatarBg = AvatarColorForSeed(tm.Name)
		if isOwner {
			tm.Role = "Owner"
		} else if roleDB == "admin" {
			tm.Role = "Admin"
		} else {
			tm.Role = "Member"
		}
		tm.Presence = "Online"
		out = append(out, tm)
	}
	return out, rows.Err()
}

func (m *PostgresUserModel) loadCalendarEvents(workspaceID string) ([]CalendarEventDTO, error) {
	rows, err := m.db.Query(`
		SELECT id::text, title, starts_at, ends_at, platform, calendar_source, meeting_url, template_name, auto_join
		FROM calendar_events
		WHERE workspace_id::text = $1
		ORDER BY starts_at ASC
	`, workspaceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]CalendarEventDTO, 0)
	for rows.Next() {
		var ev CalendarEventDTO
		var startAt, endAt time.Time
		if err := rows.Scan(&ev.ID, &ev.Title, &startAt, &endAt, &ev.Platform, &ev.CalendarSource, &ev.MeetingURL, &ev.TemplateName, &ev.AutoJoin); err != nil {
			return nil, err
		}
		s := startAt.In(wibLoc())
		e := endAt.In(wibLoc())
		ev.DateLabel = s.Format("02 Jan 2006")
		ev.TimeRange = fmt.Sprintf("%s - %s WIB", s.Format("15:04"), e.Format("15:04"))
		ev.ParticipantsCount = 4
		out = append(out, ev)
	}
	return out, rows.Err()
}

func (m *PostgresUserModel) loadSyncLogs(workspaceID string) ([]SyncLogDTO, error) {
	rows, err := m.db.Query(`
		SELECT id::text, meeting_title, workflow, provider, status, detail, created_at
		FROM user_sync_logs
		WHERE workspace_id::text = $1
		ORDER BY created_at DESC
		LIMIT 30
	`, workspaceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]SyncLogDTO, 0)
	for rows.Next() {
		var item SyncLogDTO
		var createdAt time.Time
		if err := rows.Scan(&item.ID, &item.MeetingTitle, &item.Workflow, &item.Provider, &item.Status, &item.Detail, &createdAt); err != nil {
			return nil, err
		}
		item.TimestampLabel = formatRelativeTime(createdAt)
		out = append(out, item)
	}
	return out, rows.Err()
}

func (m *PostgresUserModel) loadActivities(workspaceID string) ([]ActivityDTO, error) {
	rows, err := m.db.Query(`
		SELECT al.id::text, COALESCE(u.name, 'Sistem Minutly'), al.action, al.reason, al.target_type, al.created_at
		FROM audit_logs al
		LEFT JOIN users u ON u.id = al.actor_id
		WHERE (u.workspace_id::text = $1) OR (al.target_id = $1)
		ORDER BY al.created_at DESC
		LIMIT 12
	`, workspaceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]ActivityDTO, 0)
	for rows.Next() {
		var item ActivityDTO
		var action, reason, targetType string
		var createdAt time.Time
		if err := rows.Scan(&item.ID, &item.ActorName, &action, &reason, &targetType, &createdAt); err != nil {
			return nil, err
		}
		item.ActorInitials = BuildInitials(item.ActorName)
		item.ActorBg = AvatarColorForSeed(item.ActorName)
		item.ActionText = reason
		if item.ActionText == "" {
			item.ActionText = action
		}
		item.TargetLabel = strings.ToUpper(targetType)
		item.TimeAgo = formatRelativeTime(createdAt)
		out = append(out, item)
	}
	return out, rows.Err()
}

func (m *PostgresUserModel) loadInvoices(workspaceID string) ([]InvoiceDTO, error) {
	rows, err := m.db.Query(`
		SELECT id::text, category, payment_channel, gross_amount_idr, status, recorded_at
		FROM financial_ledger
		WHERE workspace_id = $1::uuid AND entry_type = 'income'
		ORDER BY recorded_at DESC
		LIMIT 50
	`, workspaceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]InvoiceDTO, 0)
	for rows.Next() {
		var inv InvoiceDTO
		var rawID, statusDB string
		var gross int64
		var recordedAt time.Time
		if err := rows.Scan(&rawID, &inv.PlanName, &inv.Channel, &gross, &statusDB, &recordedAt); err != nil {
			return nil, err
		}
		cleanID := strings.ToUpper(strings.ReplaceAll(rawID, "-", ""))
		if len(cleanID) > 6 {
			cleanID = cleanID[:6]
		}
		inv.ID = "INV-" + cleanID
		inv.Date = recordedAt.In(wibLoc()).Format("02 Jan 2006")
		inv.AmountIdr = formatRupiah64(gross)
		if statusDB == "verified" {
			inv.Status = "Paid"
		} else {
			inv.Status = "Pending"
		}
		out = append(out, inv)
	}
	return out, rows.Err()
}

func (m *PostgresUserModel) loadAnnouncements() ([]AnnouncementDTO, error) {
	rows, err := m.db.Query(`
		SELECT id::text, title, message, alert_type
		FROM announcements
		WHERE is_active = TRUE
		ORDER BY starts_at DESC
		LIMIT 5
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]AnnouncementDTO, 0)
	for rows.Next() {
		var a AnnouncementDTO
		if err := rows.Scan(&a.ID, &a.Title, &a.Message, &a.AlertType); err != nil {
			return nil, err
		}
		out = append(out, a)
	}
	return out, rows.Err()
}

func (m *PostgresUserModel) loadFeatureFlags(planID string) (map[string]bool, error) {
	rows, err := m.db.Query(`SELECT flag_key, is_enabled, rollout_scope FROM feature_flags`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make(map[string]bool)
	for rows.Next() {
		var key, scope string
		var enabled bool
		if err := rows.Scan(&key, &enabled, &scope); err != nil {
			return nil, err
		}
		if !enabled {
			out[key] = false
			continue
		}
		if scope == "pro_team" && strings.ToLower(planID) == "free" {
			out[key] = false
			continue
		}
		out[key] = true
	}
	return out, rows.Err()
}

func (m *PostgresUserModel) loadSystemPolicy() SystemPolicyDTO {
	policy := SystemPolicyDTO{
		MaintenanceMode: false,
		MaxFileMb:       200,
		AllowedFormats:  ".mp3, .wav, .m4a, .mp4, .webm",
	}
	rows, err := m.db.Query(`SELECT setting_key, setting_value FROM system_settings`)
	if err != nil {
		return policy
	}
	defer rows.Close()

	for rows.Next() {
		var k, v string
		if err := rows.Scan(&k, &v); err == nil {
			switch k {
			case "maintenance_mode":
				policy.MaintenanceMode = strings.EqualFold(v, "true")
			case "max_file_mb":
				var mb int
				if _, scanErr := fmt.Sscanf(v, "%d", &mb); scanErr == nil && mb > 0 {
					policy.MaxFileMb = mb
				}
			case "allowed_formats":
				policy.AllowedFormats = v
			}
		}
	}
	return policy
}

func (m *PostgresUserModel) loadQuotaRequests(workspaceID string) ([]QuotaRequestDTO, error) {
	rows, err := m.db.Query(`
		SELECT id::text, requested_minutes, reason, status, created_at
		FROM quota_requests
		WHERE workspace_id::text = $1
		ORDER BY created_at DESC
		LIMIT 10
	`, workspaceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]QuotaRequestDTO, 0)
	for rows.Next() {
		var q QuotaRequestDTO
		var createdAt time.Time
		if err := rows.Scan(&q.ID, &q.RequestedMinutes, &q.Reason, &q.Status, &createdAt); err != nil {
			return nil, err
		}
		q.CreatedAt = formatRelativeTime(createdAt)
		out = append(out, q)
	}
	return out, rows.Err()
}

func (m *PostgresUserModel) loadUserSupportTickets(workspaceID string) ([]UserSupportTicketDTO, error) {
	rows, err := m.db.Query(`
		SELECT id::text, category, priority, status, created_at
		FROM support_tickets
		WHERE workspace_id::text = $1
		ORDER BY created_at DESC
		LIMIT 10
	`, workspaceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]UserSupportTicketDTO, 0)
	for rows.Next() {
		var t UserSupportTicketDTO
		var createdAt time.Time
		if err := rows.Scan(&t.ID, &t.Category, &t.Priority, &t.Status, &createdAt); err != nil {
			return nil, err
		}
		t.CreatedAt = formatRelativeTime(createdAt)
		out = append(out, t)
	}
	return out, rows.Err()
}

func (m *PostgresUserModel) buildDailyQuotaSeries(workspaceID string) []DailyQuotaPointDTO {
	now := time.Now().In(wibLoc())
	points := make([]DailyQuotaPointDTO, 7)
	dayMap := make(map[string]int)
	rows, err := m.db.Query(`
		SELECT TO_CHAR(created_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') AS d,
		       COALESCE(SUM(GREATEST(1, CEIL(duration_sec / 60.0)))::int, 0)
		FROM meetings
		WHERE workspace_id::text = $1 AND created_at >= NOW() - INTERVAL '7 days'
		GROUP BY d
	`, workspaceID)
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var d string
			var mins int
			if rows.Scan(&d, &mins) == nil {
				dayMap[d] = mins
			}
		}
	}

	for i := 6; i >= 0; i-- {
		dt := now.AddDate(0, 0, -i)
		key := dt.Format("2006-01-02")
		points[6-i] = DailyQuotaPointDTO{
			Day:     formatIndonesianShortDate(dt),
			Minutes: dayMap[key],
		}
	}
	return points
}

func (m *PostgresUserModel) buildOverviewSeries(workspaceID string) map[string][]MeetingOverviewPointDTO {
	series := map[string][]MeetingOverviewPointDTO{
		"Minggu Ini":  make([]MeetingOverviewPointDTO, 0, 7),
		"Bulan Ini":   make([]MeetingOverviewPointDTO, 0, 7),
		"Kuartal Ini": make([]MeetingOverviewPointDTO, 0, 4),
	}

	now := time.Now().In(wibLoc())
	// Map todos by day for last 7 days
	todoByDay := make(map[string][3]int)
	rows, err := m.db.Query(`
		SELECT
			TO_CHAR(created_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') AS d,
			COUNT(*) FILTER (WHERE status = 'done')::int,
			COUNT(*) FILTER (WHERE status IN ('in_progress', 'review'))::int,
			COUNT(*) FILTER (WHERE status = 'todo')::int
		FROM todos
		WHERE workspace_id::text = $1 AND created_at >= NOW() - INTERVAL '30 days'
		GROUP BY d
	`, workspaceID)
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var d string
			var c, p, t int
			if rows.Scan(&d, &c, &p, &t) == nil {
				todoByDay[d] = [3]int{c, p, t}
			}
		}
	}

	weekdayNames := []string{"Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"}
	for i := 6; i >= 0; i-- {
		dt := now.AddDate(0, 0, -i)
		counts := todoByDay[dt.Format("2006-01-02")]
		series["Minggu Ini"] = append(series["Minggu Ini"], MeetingOverviewPointDTO{
			Date:       weekdayNames[dt.Weekday()],
			Completed:  counts[0],
			InProgress: counts[1],
			Todo:       counts[2],
		})
	}

	// Bulan Ini: 6 buckets of 5 days each
	for b := 5; b >= 0; b-- {
		bucketEnd := now.AddDate(0, 0, -b*5)
		var cSum, pSum, tSum int
		for d := 0; d < 5; d++ {
			dt := bucketEnd.AddDate(0, 0, -d)
			counts := todoByDay[dt.Format("2006-01-02")]
			cSum += counts[0]
			pSum += counts[1]
			tSum += counts[2]
		}
		series["Bulan Ini"] = append(series["Bulan Ini"], MeetingOverviewPointDTO{
			Date:       formatIndonesianShortDate(bucketEnd),
			Completed:  cSum,
			InProgress: pSum,
			Todo:       tSum,
		})
	}

	// Kuartal Ini: total per month (last 3 months)
	mRows, err := m.db.Query(`
		SELECT
			TO_CHAR(created_at AT TIME ZONE 'Asia/Jakarta', 'Mon YYYY') AS lbl,
			COUNT(*) FILTER (WHERE status = 'done')::int,
			COUNT(*) FILTER (WHERE status IN ('in_progress', 'review'))::int,
			COUNT(*) FILTER (WHERE status = 'todo')::int
		FROM todos
		WHERE workspace_id::text = $1 AND created_at >= NOW() - INTERVAL '90 days'
		GROUP BY lbl, DATE_TRUNC('month', created_at AT TIME ZONE 'Asia/Jakarta')
		ORDER BY DATE_TRUNC('month', created_at AT TIME ZONE 'Asia/Jakarta') ASC
	`, workspaceID)
	if err == nil {
		defer mRows.Close()
		for mRows.Next() {
			var pt MeetingOverviewPointDTO
			if mRows.Scan(&pt.Date, &pt.Completed, &pt.InProgress, &pt.Todo) == nil {
				series["Kuartal Ini"] = append(series["Kuartal Ini"], pt)
			}
		}
	}
	if len(series["Kuartal Ini"]) == 0 {
		series["Kuartal Ini"] = append(series["Kuartal Ini"], MeetingOverviewPointDTO{
			Date:       now.Format("Jan 2006"),
			Completed:  0,
			InProgress: 0,
			Todo:       0,
		})
	}

	return series
}

func decodeStringArray(raw string) []string {
	var arr []string
	if err := json.Unmarshal([]byte(raw), &arr); err != nil || arr == nil {
		return []string{}
	}
	return arr
}

func wibLoc() *time.Location {
	loc, err := time.LoadLocation("Asia/Jakarta")
	if err != nil {
		return time.FixedZone("WIB", 7*3600)
	}
	return loc
}

func maxInt(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func formatTimezoneLabel(dbVal string) string {
	switch dbVal {
	case "Asia/Makassar":
		return "WITA (Asia/Makassar)"
	case "Asia/Jayapura":
		return "WIT (Asia/Jayapura)"
	case "UTC":
		return "UTC"
	default:
		return "WIB (Asia/Jakarta)"
	}
}

func parseTimezoneDB(label string) string {
	switch {
	case strings.Contains(label, "Makassar"):
		return "Asia/Makassar"
	case strings.Contains(label, "Jayapura"):
		return "Asia/Jayapura"
	case strings.EqualFold(label, "UTC"):
		return "UTC"
	default:
		return "Asia/Jakarta"
	}
}

func formatMeetingStatusLabel(st string) string {
	switch strings.ToLower(st) {
	case "completed":
		return "Completed"
	case "processing":
		return "Processing"
	case "failed":
		return "Failed"
	default:
		return "Queued"
	}
}

func formatSyncBadgeLabel(sb string) string {
	switch strings.ToLower(sb) {
	case "synced":
		return "Synced"
	case "pending":
		return "Pending"
	default:
		return "Draft"
	}
}

func formatTodoPriorityLabel(p string) string {
	switch strings.ToLower(p) {
	case "high":
		return "High"
	case "low":
		return "Low"
	default:
		return "Medium"
	}
}

func formatTodoStatusLabel(st string) string {
	switch strings.ToLower(st) {
	case "in_progress":
		return "In Progress"
	case "review":
		return "Review"
	case "done":
		return "Done"
	default:
		return "To Do"
	}
}

func parseTodoStatusDB(label string) string {
	switch strings.ToLower(strings.TrimSpace(label)) {
	case "in progress", "in_progress":
		return "in_progress"
	case "review":
		return "review"
	case "done":
		return "done"
	default:
		return "todo"
	}
}

func formatTodoSyncLabel(st string) string {
	switch strings.ToLower(st) {
	case "synced":
		return "Synced"
	case "pending":
		return "Pending"
	default:
		return "Manual"
	}
}

func formatIndonesianShortDate(t time.Time) string {
	months := []string{"", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"}
	return fmt.Sprintf("%02d %s", t.Day(), months[t.Month()])
}

func formatRelativeTime(t time.Time) string {
	diff := time.Since(t)
	if diff < time.Minute {
		return "Baru saja"
	}
	if diff < time.Hour {
		return fmt.Sprintf("%dm lalu", int(diff.Minutes()))
	}
	if diff < 24*time.Hour {
		return fmt.Sprintf("%dj lalu", int(diff.Hours()))
	}
	return formatIndonesianShortDate(t.In(wibLoc()))
}

func formatRupiah(amount int) string {
	return formatRupiah64(int64(amount))
}

func formatRupiah64(amount int64) string {
	s := fmt.Sprintf("%d", amount)
	var parts []string
	for len(s) > 3 {
		parts = append([]string{s[len(s)-3:]}, parts...)
		s = s[:len(s)-3]
	}
	parts = append([]string{s}, parts...)
	return "Rp " + strings.Join(parts, ".")
}

func providerDescription(provider string) string {
	switch provider {
	case "Notion":
		return "Buat halaman notulen otomatis di database Notion dan dorong daftar tugas."
	case "Google Docs & Drive":
		return "Ekspor dokumen Google Docs rapi beserta rekaman ke folder Google Drive tim."
	case "Slack":
		return "Kirim ringkasan rapat & daftar Action Items otomatis ke channel Slack proyek."
	case "Discord":
		return "Bagikan notulen instan dan pengingat H-1 melalui webhook channel Discord tim."
	case "Trello":
		return "Konversi otomatis Action Items hasil rapat menjadi kartu di Board Trello."
	case "Linear":
		return "Buat issue Engineering langsung ke sprint team board Linear lengkap dengan prioritas."
	case "WhatsApp":
		return "Kirim pengingat tenggat Action Items ke PIC melalui notifikasi WhatsApp Business."
	case "Email":
		return "Distribusi otomatis ringkasan rapat & digest To-Do pagi hari ke email seluruh peserta."
	default:
		return "Integrasi eksternal workspace Minutly."
	}
}
