package routes_test

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"minutly-backend/config"
	"minutly-backend/controllers"
	authCtrl "minutly-backend/controllers/auth"
	pubShareCtrl "minutly-backend/controllers/public/share"
	saAiCostCtrl "minutly-backend/controllers/superadmin/aicost"
	saAuditCtrl "minutly-backend/controllers/superadmin/auditlogs"
	saDashCtrl "minutly-backend/controllers/superadmin/dashboard"
	saFinanceCtrl "minutly-backend/controllers/superadmin/finance"
	saIntCtrl "minutly-backend/controllers/superadmin/integrations"
	saPipeCtrl "minutly-backend/controllers/superadmin/pipeline"
	saPlansCtrl "minutly-backend/controllers/superadmin/plans"
	saPromptsCtrl "minutly-backend/controllers/superadmin/prompts"
	saReleasesCtrl "minutly-backend/controllers/superadmin/releases"
	saSchedCtrl "minutly-backend/controllers/superadmin/scheduler"
	saSecCtrl "minutly-backend/controllers/superadmin/security"
	saStorageCtrl "minutly-backend/controllers/superadmin/storage"
	saSummaryCtrl "minutly-backend/controllers/superadmin/summary"
	saSupportCtrl "minutly-backend/controllers/superadmin/support"
	saSysCtrl "minutly-backend/controllers/superadmin/sysconfig"
	saTeamCtrl "minutly-backend/controllers/superadmin/team"
	saWorkspacesCtrl "minutly-backend/controllers/superadmin/workspaces"
	uBillingCtrl "minutly-backend/controllers/user/billing"
	uBootCtrl "minutly-backend/controllers/user/bootstrap"
	uCalCtrl "minutly-backend/controllers/user/calendar"
	uIntCtrl "minutly-backend/controllers/user/integrations"
	uMeetingsCtrl "minutly-backend/controllers/user/meetings"
	uSettingsCtrl "minutly-backend/controllers/user/settings"
	uTeamCtrl "minutly-backend/controllers/user/team"
	uTplCtrl "minutly-backend/controllers/user/templates"
	uTodosCtrl "minutly-backend/controllers/user/todos"
	"minutly-backend/models"
	authModel "minutly-backend/models/auth"
	saModel "minutly-backend/models/superadmin"
	userModel "minutly-backend/models/user"
	"minutly-backend/routes"
)

func doRequest(t *testing.T, h http.Handler, method, path, token string, body interface{}) (int, map[string]interface{}) {
	t.Helper()
	var buf bytes.Buffer
	if body != nil {
		if err := json.NewEncoder(&buf).Encode(body); err != nil {
			t.Fatalf("encode body: %v", err)
		}
	}
	req := httptest.NewRequest(method, path, &buf)
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)

	var decoded map[string]interface{}
	_ = json.Unmarshal(rec.Body.Bytes(), &decoded)
	return rec.Code, decoded
}

func TestSecurityIsolationAndFullDatabaseSync(t *testing.T) {
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		dbURL = "postgres://muhfaiizr@localhost:5432/minutly?sslmode=disable"
	}

	db, err := config.ConnectPostgres(dbURL)
	if err != nil {
		t.Fatalf("connect postgres: %v", err)
	}
	t.Cleanup(func() { _ = db.Close() })

	if err := config.EnsureDefaultAccounts(db); err != nil {
		t.Fatalf("EnsureDefaultAccounts: %v", err)
	}

	cfg := config.AppConfig{
		AppPort:        "8080",
		DatabaseURL:    dbURL,
		FrontendOrigin: "http://localhost:3000",
		JWTSecret:      "minutly-test-secret",
	}
	tokens := config.NewHMACTokenService(cfg.JWTSecret)
	workspaceModel := models.NewWorkspaceModel(db)
	authRepo := authModel.NewPostgresAuthModel(db)
	userRepo := userModel.NewPostgresUserModel(db)
	saWorkspaceRepo := saModel.NewPostgresWorkspaceAdminModel(db)
	saPlansRepo := saModel.NewPostgresPlansModel(db)
	saFinanceRepo := saModel.NewPostgresFinanceModel(db)
	saOpsRepo := saModel.NewPostgresOpsModel(db)

	handler := routes.Register(cfg, routes.Dependencies{
		DB:               db,
		Tokens:           tokens,
		API:              controllers.NewAPIController(workspaceModel),
		Login:            authCtrl.NewLoginController(authRepo, tokens),
		Register:         authCtrl.NewRegisterController(authRepo, tokens),
		PubShare:         pubShareCtrl.NewShareController(userRepo),
		UserBootstrap:    uBootCtrl.NewBootstrapController(userRepo),
		UserMeetings:     uMeetingsCtrl.NewMeetingsController(userRepo),
		UserTodos:        uTodosCtrl.NewTodosController(userRepo),
		UserCalendar:     uCalCtrl.NewCalendarController(userRepo),
		UserTemplates:    uTplCtrl.NewTemplatesController(userRepo),
		UserIntegrations: uIntCtrl.NewIntegrationsController(userRepo),
		UserTeam:         uTeamCtrl.NewTeamController(userRepo),
		UserBilling:      uBillingCtrl.NewBillingController(userRepo),
		UserSettings:     uSettingsCtrl.NewSettingsController(userRepo),
		SASummary:        saSummaryCtrl.NewSummaryController(saOpsRepo),
		SADashboard:      saDashCtrl.NewDashboardController(saOpsRepo),
		SAWorkspaces:     saWorkspacesCtrl.NewWorkspacesController(saWorkspaceRepo),
		SAPlans:          saPlansCtrl.NewPlansController(saPlansRepo),
		SAFinance:        saFinanceCtrl.NewFinanceController(saFinanceRepo),
		SAPipeline:       saPipeCtrl.NewPipelineController(saOpsRepo),
		SAAiCost:         saAiCostCtrl.NewAiCostController(saOpsRepo),
		SAPrompts:        saPromptsCtrl.NewPromptsController(saOpsRepo),
		SAScheduler:      saSchedCtrl.NewSchedulerController(saOpsRepo),
		SAIntegrations:   saIntCtrl.NewIntegrationsController(saOpsRepo),
		SAStorage:        saStorageCtrl.NewStorageController(saOpsRepo),
		SAReleases:       saReleasesCtrl.NewReleasesController(saOpsRepo),
		SASysConfig:      saSysCtrl.NewSysConfigController(saOpsRepo),
		SASupport:        saSupportCtrl.NewSupportController(saOpsRepo, tokens),
		SASecurity:       saSecCtrl.NewSecurityController(saOpsRepo),
		SATeam:           saTeamCtrl.NewTeamController(saOpsRepo),
		SAAuditLogs:      saAuditCtrl.NewAuditLogsController(saOpsRepo),
	})

	arkanaID := "11111111-1111-1111-1111-111111111111"
	t.Cleanup(func() {
		_, _ = db.Exec(`DELETE FROM todos WHERE workspace_id::text = $1 AND title LIKE '%[E2E-TEST]%'`, arkanaID)
		_, _ = db.Exec(`DELETE FROM job_logs WHERE workspace_id::text = $1 AND meeting_id IN (SELECT id FROM meetings WHERE title LIKE '%[E2E-TEST]%')`, arkanaID)
		_, _ = db.Exec(`DELETE FROM storage_objects WHERE workspace_id::text = $1 AND meeting_id IN (SELECT id FROM meetings WHERE title LIKE '%[E2E-TEST]%')`, arkanaID)
		_, _ = db.Exec(`DELETE FROM meetings WHERE workspace_id::text = $1 AND title LIKE '%[E2E-TEST]%'`, arkanaID)
		_, _ = db.Exec(`DELETE FROM quota_requests WHERE workspace_id::text = $1 AND reason LIKE '%[E2E-TEST]%'`, arkanaID)
		_, _ = db.Exec(`DELETE FROM support_tickets WHERE workspace_id::text = $1 AND technical_trace LIKE '%[E2E-TEST]%'`, arkanaID)
		_, _ = db.Exec(`DELETE FROM announcements WHERE title LIKE '%[E2E-TEST]%'`)
		_, _ = db.Exec(`DELETE FROM financial_ledger WHERE workspace_id::text = $1 AND notes LIKE '%Arkana Studio%'`, arkanaID)
		_, _ = db.Exec(`DELETE FROM blocked_ips WHERE reason LIKE '%mailinator.com%'`)
		_, _ = db.Exec(`DELETE FROM audit_logs WHERE reason LIKE '%[E2E-TEST]%' OR action IN ('CREATE_MEETING','CHANGE_PLAN','REQUEST_QUOTA','CREATE_SUPPORT_TICKET','START_READONLY_IMPERSONATION','TOGGLE_WORKSPACE_STATUS','PUBLISH_ANNOUNCEMENT','RESOLVE_QUOTA_REQUEST','BLOCK_DISPOSABLE_SIGNUP') AND created_at > NOW() - INTERVAL '5 minutes'`)
		_, _ = db.Exec(`UPDATE workspaces SET plan_id = 'pro', quota_minutes_limit = 600, quota_minutes_used = 0, status = 'active' WHERE id::text = $1`, arkanaID)
	})

	// 1. Login User (Nadia) & Superadmin
	code, userLogin := doRequest(t, handler, http.MethodPost, "/api/auth/login", "", map[string]string{
		"email":    "nadia@arkana.id",
		"password": "Minutly123!",
	})
	if code != http.StatusOK {
		t.Fatalf("expected user login 200, got %d: %v", code, userLogin)
	}
	userToken := userLogin["data"].(map[string]interface{})["accessToken"].(string)

	code, saLogin := doRequest(t, handler, http.MethodPost, "/api/auth/login", "", map[string]string{
		"email":    "superadmin@minutly.id",
		"password": "Minutly123!",
	})
	if code != http.StatusOK {
		t.Fatalf("expected superadmin login 200, got %d: %v", code, saLogin)
	}
	saToken := saLogin["data"].(map[string]interface{})["accessToken"].(string)

	// 2. Security & Space Isolation Assertions
	if code, _ := doRequest(t, handler, http.MethodGet, "/api/superadmin/dashboard", "", nil); code != http.StatusUnauthorized {
		t.Fatalf("expected unauthenticated superadmin 401, got %d", code)
	}
	if code, _ := doRequest(t, handler, http.MethodGet, "/api/user/bootstrap", "", nil); code != http.StatusUnauthorized {
		t.Fatalf("expected unauthenticated user 401, got %d", code)
	}
	if code, _ := doRequest(t, handler, http.MethodGet, "/api/superadmin/workspaces", userToken, nil); code != http.StatusForbidden {
		t.Fatalf("expected user -> superadmin 403, got %d", code)
	}
	if code, _ := doRequest(t, handler, http.MethodGet, "/api/user/bootstrap", saToken, nil); code != http.StatusForbidden {
		t.Fatalf("expected non-impersonating superadmin -> user 403, got %d", code)
	}
	if code, _ := doRequest(t, handler, http.MethodPost, "/api/auth/register", "", map[string]string{
		"firstName": "Spam",
		"lastName":  "Bot",
		"email":     "spam@mailinator.com",
		"password":  "Minutly123!",
	}); code != http.StatusBadRequest {
		t.Fatalf("expected disposable email block 400, got %d", code)
	}

	// 3. User Actions -> Synchronize to Superadmin
	code, mResp := doRequest(t, handler, http.MethodPost, "/api/user/meetings", userToken, map[string]interface{}{
		"title":           "Rapat Sinkronisasi [E2E-TEST]",
		"tag":             "Product",
		"language":        "ID",
		"templateName":    "General Meeting",
		"durationMinutes": 10,
		"sourceType":      "transcript",
		"rawTranscript":   "Nadia: Pastikan integrasi database berjalan real time.\nRizky: Siap dikerjakan.",
	})
	if code != http.StatusCreated {
		t.Fatalf("expected create meeting 201, got %d: %v", code, mResp)
	}

	if code, resp := doRequest(t, handler, http.MethodPost, "/api/user/billing/request-quota", userToken, map[string]interface{}{
		"requestedMinutes": 200,
		"reason":           "Kebutuhan sprint [E2E-TEST]",
	}); code != http.StatusCreated {
		t.Fatalf("expected request quota 201, got %d: %v", code, resp)
	}

	if code, resp := doRequest(t, handler, http.MethodPost, "/api/user/settings/support-ticket", userToken, map[string]interface{}{
		"category": "Bug UI",
		"priority": "high",
		"message":  "Trace test [E2E-TEST]",
	}); code != http.StatusCreated {
		t.Fatalf("expected support ticket 201, got %d: %v", code, resp)
	}

	if code, resp := doRequest(t, handler, http.MethodPost, "/api/user/billing/change-plan", userToken, map[string]interface{}{
		"planId": "team",
	}); code != http.StatusOK {
		t.Fatalf("expected upgrade plan 200, got %d: %v", code, resp)
	}

	// Verify Superadmin Finance immediately reflects the real income from Arkana Studio upgrade
	code, finResp := doRequest(t, handler, http.MethodGet, "/api/superadmin/finance?period=Bulanan", saToken, nil)
	if code != http.StatusOK {
		t.Fatalf("expected superadmin finance 200, got %d", code)
	}
	finData := finResp["data"].(map[string]interface{})
	if finData["totalRevenueIdr"].(float64) <= 0 {
		t.Fatalf("expected non-zero revenue after user upgrade, got %v", finData["totalRevenueIdr"])
	}

	// Verify Superadmin Dashboard sees the quota request & approves it
	code, dashResp := doRequest(t, handler, http.MethodGet, "/api/superadmin/dashboard?period=Bulanan", saToken, nil)
	if code != http.StatusOK {
		t.Fatalf("expected superadmin dashboard 200, got %d", code)
	}
	dashData := dashResp["data"].(map[string]interface{})
	reqs := dashData["pendingQuotaRequests"].([]interface{})
	if len(reqs) == 0 {
		t.Fatalf("expected pending quota request in superadmin dashboard")
	}
	reqID := reqs[0].(map[string]interface{})["id"].(string)
	if code, _ := doRequest(t, handler, http.MethodPost, "/api/superadmin/dashboard/quota-requests", saToken, map[string]string{
		"requestId": reqID,
		"action":    "approve",
	}); code != http.StatusOK {
		t.Fatalf("expected approve quota request 200, got %d", code)
	}

	// 4. Superadmin Announcement & Read-Only Impersonation -> Sync to User
	if code, _ := doRequest(t, handler, http.MethodPost, "/api/superadmin/releases/announcements", saToken, map[string]string{
		"title":      "Broadcast [E2E-TEST]",
		"message":    "Pembaruan sistem selesai.",
		"alertType":  "Info",
		"targetRole": "Semua Pengguna",
	}); code != http.StatusCreated {
		t.Fatalf("expected create announcement 201, got %d", code)
	}

	code, impResp := doRequest(t, handler, http.MethodPost, "/api/superadmin/support/impersonate", saToken, map[string]string{
		"workspaceId": arkanaID,
		"reason":      "Audit E2E-TEST",
	})
	if code != http.StatusOK {
		t.Fatalf("expected impersonation 200, got %d: %v", code, impResp)
	}
	impToken := impResp["data"].(map[string]interface{})["impersonationToken"].(string)

	// Impersonation can READ /api/user/bootstrap
	code, bootResp := doRequest(t, handler, http.MethodGet, "/api/user/bootstrap", impToken, nil)
	if code != http.StatusOK {
		t.Fatalf("expected impersonation read bootstrap 200, got %d", code)
	}
	anns := bootResp["data"].(map[string]interface{})["Announcements"].([]interface{})
	if len(anns) == 0 {
		t.Fatalf("expected superadmin announcement visible in user bootstrap")
	}

	// Impersonation MUST BE BLOCKED (403) on writes
	if code, _ := doRequest(t, handler, http.MethodPost, "/api/user/todos", impToken, map[string]string{
		"title": "Blocked Write",
	}); code != http.StatusForbidden {
		t.Fatalf("expected impersonation write 403, got %d", code)
	}

	// 5. Suspend Workspace -> User Blocked 403 -> Restore Active -> User Allowed 200
	if code, _ := doRequest(t, handler, http.MethodPost, "/api/superadmin/workspaces/status", saToken, map[string]string{
		"workspaceId": arkanaID,
	}); code != http.StatusOK {
		t.Fatalf("expected suspend toggle 200, got %d", code)
	}
	code, suspResp := doRequest(t, handler, http.MethodGet, "/api/user/bootstrap", userToken, nil)
	if code != http.StatusForbidden || !strings.Contains(suspResp["error"].(string), "WORKSPACE_SUSPENDED") {
		t.Fatalf("expected suspended workspace 403 WORKSPACE_SUSPENDED, got %d: %v", code, suspResp)
	}
	if code, _ := doRequest(t, handler, http.MethodPost, "/api/superadmin/workspaces/status", saToken, map[string]string{
		"workspaceId": arkanaID,
	}); code != http.StatusOK {
		t.Fatalf("expected restore active toggle 200, got %d", code)
	}
	if code, _ := doRequest(t, handler, http.MethodGet, "/api/user/bootstrap", userToken, nil); code != http.StatusOK {
		t.Fatalf("expected restored workspace bootstrap 200, got %d", code)
	}
}
