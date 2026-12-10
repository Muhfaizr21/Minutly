package user

import (
	"encoding/json"
	"fmt"
	"strings"
	"time"
)

type CreateTodoInput struct {
	WorkspaceID string
	UserID      string
	Title       string
	Description string
	MeetingID   string
	AssigneeID  string
	DueDate     string
	Priority    string
	Status      string
	CategoryTag string
}

func (m *PostgresUserModel) CreateTodo(in CreateTodoInput) error {
	var assigneeName string
	if in.AssigneeID != "" {
		_ = m.db.QueryRow(`SELECT name FROM users WHERE id::text = $1 AND workspace_id::text = $2`, in.AssigneeID, in.WorkspaceID).Scan(&assigneeName)
	}
	if assigneeName == "" {
		_ = m.db.QueryRow(`SELECT name FROM users WHERE id::text = $1`, in.UserID).Scan(&assigneeName)
		in.AssigneeID = in.UserID
	}

	var meetingArg interface{}
	if strings.TrimSpace(in.MeetingID) != "" {
		var exists int
		if m.db.QueryRow(`SELECT COUNT(*) FROM meetings WHERE id::text = $1 AND workspace_id::text = $2`, in.MeetingID, in.WorkspaceID).Scan(&exists) == nil && exists > 0 {
			meetingArg = in.MeetingID
		}
	}

	prioDB := strings.ToLower(strings.TrimSpace(in.Priority))
	if prioDB != "high" && prioDB != "low" {
		prioDB = "medium"
	}
	statusDB := parseTodoStatusDB(in.Status)
	dueDate := strings.TrimSpace(in.DueDate)
	if dueDate == "" {
		dueDate = time.Now().In(wibLoc()).AddDate(0, 0, 3).Format("2006-01-02")
	}

	_, err := m.db.Exec(`
		INSERT INTO todos (workspace_id, meeting_id, title, description, category_tag, assignee_id, assignee_name, due_date, priority, status, sync_status)
		VALUES ($1::uuid, $2, $3, $4, $5, $6::uuid, $7, $8::date, $9, $10, 'manual')
	`, in.WorkspaceID, meetingArg, in.Title, in.Description, in.CategoryTag, in.AssigneeID, assigneeName, dueDate, prioDB, statusDB)
	if err != nil {
		return err
	}

	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'CREATE_TODO', 'todo', $2, $3, 'info')
	`, in.UserID, in.WorkspaceID, "Menambahkan Action Item: "+in.Title)
	return nil
}

func (m *PostgresUserModel) UpdateTodoStatus(workspaceID, userID, todoID, statusLabel string) error {
	statusDB := parseTodoStatusDB(statusLabel)
	res, err := m.db.Exec(`
		UPDATE todos SET status = $1 WHERE id::text = $2 AND workspace_id::text = $3
	`, statusDB, todoID, workspaceID)
	if err != nil {
		return err
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return ErrTodoNotFound
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'UPDATE_TODO_STATUS', 'todo', $2, $3, 'info')
	`, userID, todoID, "Status diubah menjadi "+statusLabel)
	return nil
}

func (m *PostgresUserModel) BulkMarkTodosDone(workspaceID, userID string, todoIDs []string) error {
	for _, id := range todoIDs {
		_, _ = m.db.Exec(`UPDATE todos SET status = 'done' WHERE id::text = $1 AND workspace_id::text = $2`, id, workspaceID)
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'BULK_COMPLETE_TODOS', 'workspace', $2, $3, 'info')
	`, userID, workspaceID, fmt.Sprintf("Menyelesaikan %d Action Items sekaligus", len(todoIDs)))
	return nil
}

func (m *PostgresUserModel) BulkAssignTodos(workspaceID, userID string, todoIDs []string, assigneeID string) error {
	var assigneeName string
	if err := m.db.QueryRow(`SELECT name FROM users WHERE id::text = $1 AND workspace_id::text = $2`, assigneeID, workspaceID).Scan(&assigneeName); err != nil {
		return err
	}
	for _, id := range todoIDs {
		_, _ = m.db.Exec(`UPDATE todos SET assignee_id = $1::uuid, assignee_name = $2 WHERE id::text = $3 AND workspace_id::text = $4`, assigneeID, assigneeName, id, workspaceID)
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'BULK_ASSIGN_TODOS', 'workspace', $2, $3, 'info')
	`, userID, workspaceID, fmt.Sprintf("Menugaskan %d Action Items ke %s", len(todoIDs), assigneeName))
	return nil
}

func (m *PostgresUserModel) BulkSyncTodos(workspaceID, userID string, todoIDs []string) error {
	var allowInt bool
	_ = m.db.QueryRow(`SELECT p.allow_integrations FROM workspaces w JOIN plans p ON p.id = w.plan_id WHERE w.id::text = $1`, workspaceID).Scan(&allowInt)
	if !allowInt {
		return ErrIntegrationBlocked
	}
	var provider string
	_ = m.db.QueryRow(`SELECT provider FROM integrations WHERE workspace_id::text = $1 AND is_connected = TRUE LIMIT 1`, workspaceID).Scan(&provider)
	if provider == "" {
		provider = "Notion"
	}
	for _, id := range todoIDs {
		_, _ = m.db.Exec(`UPDATE todos SET sync_status = 'synced', sync_target = $1 WHERE id::text = $2 AND workspace_id::text = $3`, provider, id, workspaceID)
	}
	_, _ = m.db.Exec(`
		INSERT INTO user_sync_logs (workspace_id, meeting_title, workflow, provider, status, detail)
		VALUES ($1::uuid, $2, 'WF-2 Distribusi', $3, 'Sukses', $4)
	`, workspaceID, "Bulk Action Items Sync", provider, fmt.Sprintf("Mengirim %d Action Items ke %s.", len(todoIDs), provider))
	return nil
}

type CreateCalendarEventInput struct {
	WorkspaceID  string
	Title        string
	DateLabel    string
	TimeRange    string
	Platform     string
	MeetingURL   string
	TemplateName string
}

func (m *PostgresUserModel) AddCalendarEvent(in CreateCalendarEventInput) error {
	now := time.Now().In(wibLoc())
	startsAt := now.Add(24 * time.Hour)
	endsAt := startsAt.Add(45 * time.Minute)
	_, err := m.db.Exec(`
		INSERT INTO calendar_events (workspace_id, title, starts_at, ends_at, platform, calendar_source, meeting_url, template_name, auto_join)
		VALUES ($1::uuid, $2, $3, $4, $5, 'Google Calendar', $6, $7, TRUE)
	`, in.WorkspaceID, in.Title, startsAt, endsAt, in.Platform, in.MeetingURL, in.TemplateName)
	return err
}

func (m *PostgresUserModel) ToggleCalendarAutoJoin(workspaceID, eventID string) error {
	_, err := m.db.Exec(`
		UPDATE calendar_events SET auto_join = NOT auto_join WHERE id::text = $1 AND workspace_id::text = $2
	`, eventID, workspaceID)
	return err
}

func (m *PostgresUserModel) ToggleCalendarSource(workspaceID, source string) error {
	if strings.EqualFold(source, "outlook") {
		_, err := m.db.Exec(`UPDATE workspaces SET outlook_calendar_connected = NOT outlook_calendar_connected WHERE id::text = $1`, workspaceID)
		return err
	}
	_, err := m.db.Exec(`UPDATE workspaces SET google_calendar_connected = NOT google_calendar_connected WHERE id::text = $1`, workspaceID)
	return err
}

func (m *PostgresUserModel) CreateTemplate(workspaceID, name, description string, sections []string, aiInstruction string) error {
	secJSON, _ := json.Marshal(sections)
	_, err := m.db.Exec(`
		INSERT INTO templates (workspace_id, name, description, sections_json, system_prompt, target_plan, llm_model, is_active)
		VALUES ($1::uuid, $2, $3, $4::jsonb, $5, 'Pro', 'gemini-2.5-flash', TRUE)
	`, workspaceID, name, description, string(secJSON), aiInstruction)
	return err
}

func (m *PostgresUserModel) ToggleIntegrationConnection(workspaceID, integrationID, targetLabel string) error {
	var allowInt bool
	_ = m.db.QueryRow(`SELECT p.allow_integrations FROM workspaces w JOIN plans p ON p.id = w.plan_id WHERE w.id::text = $1`, workspaceID).Scan(&allowInt)
	if !allowInt {
		return ErrIntegrationBlocked
	}

	var provider string
	var currentConnected, globalEnabled bool
	err := m.db.QueryRow(`
		SELECT i.provider, i.is_connected, COALESCE(op.enabled, TRUE)
		FROM integrations i
		LEFT JOIN oauth_providers op ON LOWER(op.provider) = LOWER(i.provider)
		WHERE i.id::text = $1 AND i.workspace_id::text = $2
	`, integrationID, workspaceID).Scan(&provider, &currentConnected, &globalEnabled)
	if err != nil {
		return err
	}

	if !currentConnected && !globalEnabled {
		return ErrIntegrationBlocked
	}

	nextConnected := !currentConnected
	lbl := strings.TrimSpace(targetLabel)
	if nextConnected && lbl == "" {
		lbl = "Terhubung via OAuth Workspace"
	}
	if !nextConnected {
		lbl = "Belum terhubung"
	}
	cfgJSON, _ := json.Marshal(map[string]string{"targetLabel": lbl})

	_, err = m.db.Exec(`
		UPDATE integrations
		SET is_connected = $1,
		    auto_sync = CASE WHEN $1 THEN auto_sync ELSE FALSE END,
		    target_config_json = $2::jsonb,
		    last_sync_at = CASE WHEN $1 THEN NOW() ELSE last_sync_at END
		WHERE id::text = $3 AND workspace_id::text = $4
	`, nextConnected, string(cfgJSON), integrationID, workspaceID)
	return err
}

func (m *PostgresUserModel) ToggleIntegrationAutoSync(workspaceID, integrationID string) error {
	_, err := m.db.Exec(`
		UPDATE integrations
		SET auto_sync = NOT auto_sync
		WHERE id::text = $1 AND workspace_id::text = $2 AND is_connected = TRUE
	`, integrationID, workspaceID)
	return err
}

func (m *PostgresUserModel) InviteTeamMember(workspaceID, actorUserID, name, email, title, role, passwordHash string) error {
	var actorRole string
	_ = m.db.QueryRow(`SELECT role FROM users WHERE id::text = $1 AND workspace_id::text = $2`, actorUserID, workspaceID).Scan(&actorRole)
	if actorRole != "admin" {
		return ErrForbiddenAction
	}

	roleDB := "member"
	if strings.EqualFold(role, "Admin") {
		roleDB = "admin"
	}
	_, err := m.db.Exec(`
		INSERT INTO users (workspace_id, name, email, password_hash, role, job_title, timezone, is_active, is_workspace_owner)
		VALUES ($1::uuid, $2, LOWER($3), $4, $5, $6, 'Asia/Jakarta', TRUE, FALSE)
	`, workspaceID, name, email, passwordHash, roleDB, title)
	if err != nil {
		return err
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'INVITE_MEMBER', 'workspace', $2, $3, 'info')
	`, actorUserID, workspaceID, fmt.Sprintf("Mengundang %s (%s) sebagai %s", name, email, roleDB))
	return nil
}

func (m *PostgresUserModel) UpdateMemberRole(workspaceID, actorUserID, memberID, role string) error {
	var actorRole string
	_ = m.db.QueryRow(`SELECT role FROM users WHERE id::text = $1 AND workspace_id::text = $2`, actorUserID, workspaceID).Scan(&actorRole)
	if actorRole != "admin" {
		return ErrForbiddenAction
	}

	roleDB := "member"
	if strings.EqualFold(role, "Admin") || strings.EqualFold(role, "Owner") {
		roleDB = "admin"
	}
	_, err := m.db.Exec(`
		UPDATE users SET role = $1
		WHERE id::text = $2 AND workspace_id::text = $3 AND is_workspace_owner = FALSE
	`, roleDB, memberID, workspaceID)
	return err
}

func (m *PostgresUserModel) RemoveTeamMember(workspaceID, actorUserID, memberID string) error {
	var actorRole string
	_ = m.db.QueryRow(`SELECT role FROM users WHERE id::text = $1 AND workspace_id::text = $2`, actorUserID, workspaceID).Scan(&actorRole)
	if actorRole != "admin" {
		return ErrForbiddenAction
	}

	_, err := m.db.Exec(`
		UPDATE users SET is_active = FALSE
		WHERE id::text = $1 AND workspace_id::text = $2 AND is_workspace_owner = FALSE
	`, memberID, workspaceID)
	return err
}
