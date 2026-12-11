package user

import (
	"database/sql"
	"strings"
	"time"
)

// ListMeetingsPaginated returns tenant-scoped paginated meetings using composite indexes.
func (m *PostgresUserModel) ListMeetingsPaginated(
	workspaceID string,
	limit, offset int,
	search, folder, status, tag string,
) ([]MeetingDTO, int, error) {
	if limit <= 0 || limit > 100 {
		limit = 20
	}
	if offset < 0 {
		offset = 0
	}

	cleanQ := strings.TrimSpace(search)
	cleanFolder := strings.TrimSpace(folder)
	if strings.EqualFold(cleanFolder, "ALL") {
		cleanFolder = ""
	}
	cleanStatus := strings.ToLower(strings.TrimSpace(status))
	if cleanStatus == "all" || cleanStatus == "semua" {
		cleanStatus = ""
	}
	cleanTag := strings.TrimSpace(tag)
	if strings.EqualFold(cleanTag, "ALL") {
		cleanTag = ""
	}

	var total int
	if err := m.db.QueryRow(`
		SELECT COUNT(*)
		FROM meetings mt
		WHERE mt.workspace_id = $1::uuid
		  AND ($2 = '' OR mt.title ILIKE '%' || $2 || '%' OR mt.summary_md ILIKE '%' || $2 || '%')
		  AND ($3 = '' OR mt.folder = $3)
		  AND ($4 = '' OR LOWER(mt.status) = $4)
		  AND ($5 = '' OR LOWER(mt.tag) = LOWER($5))
	`, workspaceID, cleanQ, cleanFolder, cleanStatus, cleanTag).Scan(&total); err != nil {
		return nil, 0, err
	}

	rows, err := m.db.Query(`
		SELECT
			mt.id::text, mt.title, mt.folder, mt.tag, mt.duration_sec, mt.language,
			COALESCE(tpl.name, 'General Meeting'), mt.status, mt.sync_badge, mt.summary_md,
			mt.decisions_json::text, mt.blockers_json::text, mt.participants_json::text,
			mt.error_message, mt.created_at
		FROM meetings mt
		LEFT JOIN templates tpl ON tpl.id = mt.template_id
		WHERE mt.workspace_id = $1::uuid
		  AND ($2 = '' OR mt.title ILIKE '%' || $2 || '%' OR mt.summary_md ILIKE '%' || $2 || '%')
		  AND ($3 = '' OR mt.folder = $3)
		  AND ($4 = '' OR LOWER(mt.status) = $4)
		  AND ($5 = '' OR LOWER(mt.tag) = LOWER($5))
		ORDER BY mt.created_at DESC
		LIMIT $6 OFFSET $7
	`, workspaceID, cleanQ, cleanFolder, cleanStatus, cleanTag, limit, offset)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	out := make([]MeetingDTO, 0)
	for rows.Next() {
		var item MeetingDTO
		var decisionsRaw, blockersRaw, participantsRaw, statusDB, syncDB string
		var createdAt time.Time
		if err := rows.Scan(
			&item.ID, &item.Title, &item.Folder, &item.Tag, &item.DurationSec, &item.Language,
			&item.TemplateName, &statusDB, &syncDB, &item.SummaryMd,
			&decisionsRaw, &blockersRaw, &participantsRaw,
			&item.ErrorMessage, &createdAt,
		); err != nil {
			return nil, 0, err
		}
		item.DurationMinutes = maxInt(1, (item.DurationSec+59)/60)
		item.DateLabel = createdAt.In(wibLoc()).Format("02 Jan 2006 · 15:04") + " WIB"
		item.Status = formatMeetingStatusLabel(statusDB)
		item.SyncBadge = formatSyncBadgeLabel(syncDB)
		item.Decisions = decodeStringArray(decisionsRaw)
		item.Blockers = decodeStringArray(blockersRaw)
		item.Participants = decodeStringArray(participantsRaw)
		item.Transcript = make([]TranscriptSegmentDTO, 0)
		out = append(out, item)
	}

	return out, total, rows.Err()
}

// ListTodosPaginated returns tenant-scoped paginated Action Items.
func (m *PostgresUserModel) ListTodosPaginated(
	workspaceID, currentUserID string,
	limit, offset int,
	search, status, priority string,
) ([]TodoDTO, int, error) {
	if limit <= 0 || limit > 100 {
		limit = 20
	}
	if offset < 0 {
		offset = 0
	}

	cleanQ := strings.TrimSpace(search)
	dbStatus := ""
	switch strings.ToLower(strings.TrimSpace(status)) {
	case "to do", "todo":
		dbStatus = "todo"
	case "in progress", "in_progress":
		dbStatus = "in_progress"
	case "review":
		dbStatus = "review"
	case "done", "selesai":
		dbStatus = "done"
	}
	dbPrio := ""
	switch strings.ToLower(strings.TrimSpace(priority)) {
	case "high", "tinggi":
		dbPrio = "high"
	case "medium", "sedang":
		dbPrio = "medium"
	case "low", "rendah":
		dbPrio = "low"
	}

	var total int
	if err := m.db.QueryRow(`
		SELECT COUNT(*)
		FROM todos td
		WHERE td.workspace_id = $1::uuid
		  AND ($2 = '' OR td.title ILIKE '%' || $2 || '%' OR td.assignee_name ILIKE '%' || $2 || '%')
		  AND ($3 = '' OR td.status = $3)
		  AND ($4 = '' OR td.priority = $4)
	`, workspaceID, cleanQ, dbStatus, dbPrio).Scan(&total); err != nil {
		return nil, 0, err
	}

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
		  AND ($2 = '' OR td.title ILIKE '%' || $2 || '%' OR td.assignee_name ILIKE '%' || $2 || '%')
		  AND ($3 = '' OR td.status = $3)
		  AND ($4 = '' OR td.priority = $4)
		ORDER BY td.created_at DESC
		LIMIT $5 OFFSET $6
	`, workspaceID, cleanQ, dbStatus, dbPrio, limit, offset)
	if err != nil {
		return nil, 0, err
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
			return nil, 0, err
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
	return out, total, rows.Err()
}
