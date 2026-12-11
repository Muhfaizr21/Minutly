package routes

import (
	"database/sql"
	"net/http"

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
)

// Dependencies groups all controllers and security services injected into the router.
type Dependencies struct {
	DB     *sql.DB
	Tokens config.TokenService
	Cache  config.RuntimeCache

	API      *controllers.APIController
	Login    *authCtrl.LoginController
	Register *authCtrl.RegisterController
	PubShare *pubShareCtrl.ShareController

	// User Workspace Controllers
	UserBootstrap    *uBootCtrl.BootstrapController
	UserMeetings     *uMeetingsCtrl.MeetingsController
	UserTodos        *uTodosCtrl.TodosController
	UserCalendar     *uCalCtrl.CalendarController
	UserTemplates    *uTplCtrl.TemplatesController
	UserIntegrations *uIntCtrl.IntegrationsController
	UserTeam         *uTeamCtrl.TeamController
	UserBilling      *uBillingCtrl.BillingController
	UserSettings     *uSettingsCtrl.SettingsController

	// Superadmin Controllers
	SASummary      *saSummaryCtrl.SummaryController
	SADashboard    *saDashCtrl.DashboardController
	SAWorkspaces   *saWorkspacesCtrl.WorkspacesController
	SAPlans        *saPlansCtrl.PlansController
	SAFinance      *saFinanceCtrl.FinanceController
	SAPipeline     *saPipeCtrl.PipelineController
	SAAiCost       *saAiCostCtrl.AiCostController
	SAPrompts      *saPromptsCtrl.PromptsController
	SAScheduler    *saSchedCtrl.SchedulerController
	SAIntegrations *saIntCtrl.IntegrationsController
	SAStorage      *saStorageCtrl.StorageController
	SAReleases     *saReleasesCtrl.ReleasesController
	SASysConfig    *saSysCtrl.SysConfigController
	SASupport      *saSupportCtrl.SupportController
	SASecurity     *saSecCtrl.SecurityController
	SATeam         *saTeamCtrl.TeamController
	SAAuditLogs    *saAuditCtrl.AuditLogsController
}

// Register mounts all REST API routes with role isolation guards, Redis cache/rate limiter, and CORS middleware.
func Register(cfg config.AppConfig, deps Dependencies) http.Handler {
	mux := http.NewServeMux()
	cache := deps.Cache
	if cache == nil {
		cache = config.NewNoopRuntimeCache()
	}

	if deps.API != nil {
		deps.API.SetRuntimeInfo(cache, cfg.DatabaseURL)
	}
	if deps.SAWorkspaces != nil {
		deps.SAWorkspaces.SetCache(cache)
	}
	if deps.SASysConfig != nil {
		deps.SASysConfig.SetCache(cache)
	}
	if deps.SATeam != nil {
		deps.SATeam.SetCache(cache)
	}
	if deps.UserTeam != nil {
		deps.UserTeam.SetCache(cache)
	}

	guardAuth := func(h http.HandlerFunc) http.HandlerFunc {
		return RateLimitMiddleware(cache, "auth", cfg.RateLimitAuthRPM, h)
	}
	guardPublic := func(h http.HandlerFunc) http.HandlerFunc {
		return RateLimitMiddleware(cache, "public", cfg.RateLimitAPIRPM, h)
	}
	guardSA := func(h http.HandlerFunc) http.HandlerFunc {
		return RateLimitMiddleware(cache, "sa", cfg.RateLimitAPIRPM, RequireSuperadmin(deps.DB, deps.Tokens, cache, h))
	}
	guardUser := func(h http.HandlerFunc) http.HandlerFunc {
		return RateLimitMiddleware(cache, "user", cfg.RateLimitAPIRPM, RequireUserWorkspace(deps.DB, deps.Tokens, cache, h))
	}

	// Public & Auth Endpoints
	mux.HandleFunc("/api/health", deps.API.Health)
	mux.HandleFunc("/api/workspace/summary", guardPublic(deps.API.WorkspaceSummary))
	mux.HandleFunc("/api/auth/login", guardAuth(deps.Login.HandleLogin))
	mux.HandleFunc("/api/auth/register", guardAuth(deps.Register.HandleRegister))
	mux.HandleFunc("/api/auth/me", guardPublic(deps.Login.HandleMe))
	mux.HandleFunc("/api/public/share", guardPublic(deps.PubShare.HandleGetPublicShare))

	// User Workspace Endpoints (Strict Tenant Isolation + Active Workspace Check)
	mux.HandleFunc("/api/user/bootstrap", guardUser(deps.UserBootstrap.HandleBootstrap))
	mux.HandleFunc("/api/user/meetings", guardUser(deps.UserMeetings.HandleCollection))
	mux.HandleFunc("/api/user/meetings/retry", guardUser(deps.UserMeetings.HandleRetry))
	mux.HandleFunc("/api/user/meetings/summary", guardUser(deps.UserMeetings.HandleUpdateSummary))
	mux.HandleFunc("/api/user/meetings/resummarize", guardUser(deps.UserMeetings.HandleResummarize))
	mux.HandleFunc("/api/user/meetings/rename-speaker", guardUser(deps.UserMeetings.HandleRenameSpeaker))
	mux.HandleFunc("/api/user/meetings/comments", guardUser(deps.UserMeetings.HandleAddComment))
	mux.HandleFunc("/api/user/meetings/share", guardUser(deps.UserMeetings.HandleUpdateShare))
	mux.HandleFunc("/api/user/meetings/sync", guardUser(deps.UserMeetings.HandleSync))
	mux.HandleFunc("/api/user/todos", guardUser(deps.UserTodos.HandleCollection))
	mux.HandleFunc("/api/user/todos/status", guardUser(deps.UserTodos.HandleUpdateStatus))
	mux.HandleFunc("/api/user/todos/bulk-done", guardUser(deps.UserTodos.HandleBulkDone))
	mux.HandleFunc("/api/user/todos/bulk-assign", guardUser(deps.UserTodos.HandleBulkAssign))
	mux.HandleFunc("/api/user/todos/bulk-sync", guardUser(deps.UserTodos.HandleBulkSync))
	mux.HandleFunc("/api/user/calendar", guardUser(deps.UserCalendar.HandleCreate))
	mux.HandleFunc("/api/user/calendar/toggle-autojoin", guardUser(deps.UserCalendar.HandleToggleAutoJoin))
	mux.HandleFunc("/api/user/calendar/toggle-source", guardUser(deps.UserCalendar.HandleToggleSource))
	mux.HandleFunc("/api/user/templates", guardUser(deps.UserTemplates.HandleCreate))
	mux.HandleFunc("/api/user/integrations/toggle", guardUser(deps.UserIntegrations.HandleToggle))
	mux.HandleFunc("/api/user/integrations/autosync", guardUser(deps.UserIntegrations.HandleToggleAutoSync))
	mux.HandleFunc("/api/user/team/invite", guardUser(deps.UserTeam.HandleInvite))
	mux.HandleFunc("/api/user/team/role", guardUser(deps.UserTeam.HandleUpdateRole))
	mux.HandleFunc("/api/user/team/remove", guardUser(deps.UserTeam.HandleRemove))
	mux.HandleFunc("/api/user/billing/change-plan", guardUser(deps.UserBilling.HandleChangePlan))
	mux.HandleFunc("/api/user/billing/request-quota", guardUser(deps.UserBilling.HandleRequestQuota))
	mux.HandleFunc("/api/user/settings/profile", guardUser(deps.UserSettings.HandleUpdateProfile))
	mux.HandleFunc("/api/user/settings/password", guardUser(deps.UserSettings.HandleUpdatePassword))
	mux.HandleFunc("/api/user/settings/support-ticket", guardUser(deps.UserSettings.HandleCreateSupportTicket))

	// Superadmin Endpoints (Strict Superadmin Role Guard)
	mux.HandleFunc("/api/superadmin/summary", guardSA(deps.SASummary.HandleSummary))
	mux.HandleFunc("/api/superadmin/dashboard", guardSA(deps.SADashboard.HandleOverview))
	mux.HandleFunc("/api/superadmin/dashboard/quota-requests", guardSA(deps.SADashboard.HandleResolveQuotaRequest))
	mux.HandleFunc("/api/superadmin/workspaces", guardSA(deps.SAWorkspaces.HandleList))
	mux.HandleFunc("/api/superadmin/workspaces/quota", guardSA(deps.SAWorkspaces.HandleAdjustQuota))
	mux.HandleFunc("/api/superadmin/workspaces/status", guardSA(deps.SAWorkspaces.HandleToggleSuspend))
	mux.HandleFunc("/api/superadmin/plans", guardSA(deps.SAPlans.HandleOverview))
	mux.HandleFunc("/api/superadmin/plans/minutes", guardSA(deps.SAPlans.HandleIncreaseMinutes))
	mux.HandleFunc("/api/superadmin/plans/coupons", guardSA(deps.SAPlans.HandleCreateCoupon))
	mux.HandleFunc("/api/superadmin/plans/coupons/status", guardSA(deps.SAPlans.HandleToggleCoupon))
	mux.HandleFunc("/api/superadmin/finance", guardSA(deps.SAFinance.HandleOverview))
	mux.HandleFunc("/api/superadmin/finance/entries", guardSA(deps.SAFinance.HandleCreateEntry))
	mux.HandleFunc("/api/superadmin/finance/verify", guardSA(deps.SAFinance.HandleVerifyEntry))
	mux.HandleFunc("/api/superadmin/pipeline", guardSA(deps.SAPipeline.HandleOverview))
	mux.HandleFunc("/api/superadmin/pipeline/retry", guardSA(deps.SAPipeline.HandleRetry))
	mux.HandleFunc("/api/superadmin/pipeline/retry-all", guardSA(deps.SAPipeline.HandleRetryAll))
	mux.HandleFunc("/api/superadmin/ai-cost", guardSA(deps.SAAiCost.HandleList))
	mux.HandleFunc("/api/superadmin/prompts", guardSA(deps.SAPrompts.HandleList))
	mux.HandleFunc("/api/superadmin/prompts/update", guardSA(deps.SAPrompts.HandleUpdate))
	mux.HandleFunc("/api/superadmin/scheduler", guardSA(deps.SAScheduler.HandleOverview))
	mux.HandleFunc("/api/superadmin/scheduler/toggle", guardSA(deps.SAScheduler.HandleToggle))
	mux.HandleFunc("/api/superadmin/scheduler/run", guardSA(deps.SAScheduler.HandleRun))
	mux.HandleFunc("/api/superadmin/integrations", guardSA(deps.SAIntegrations.HandleOverview))
	mux.HandleFunc("/api/superadmin/integrations/toggle", guardSA(deps.SAIntegrations.HandleToggle))
	mux.HandleFunc("/api/superadmin/integrations/rotate-secret", guardSA(deps.SAIntegrations.HandleRotateSecret))
	mux.HandleFunc("/api/superadmin/storage", guardSA(deps.SAStorage.HandleOverview))
	mux.HandleFunc("/api/superadmin/storage/purge-orphans", guardSA(deps.SAStorage.HandlePurgeOrphans))
	mux.HandleFunc("/api/superadmin/storage/retention", guardSA(deps.SAStorage.HandleUpdateRetention))
	mux.HandleFunc("/api/superadmin/releases", guardSA(deps.SAReleases.HandleOverview))
	mux.HandleFunc("/api/superadmin/releases/flags/toggle", guardSA(deps.SAReleases.HandleToggleFlag))
	mux.HandleFunc("/api/superadmin/releases/announcements", guardSA(deps.SAReleases.HandleCreateAnnouncement))
	mux.HandleFunc("/api/superadmin/releases/announcements/toggle", guardSA(deps.SAReleases.HandleToggleAnnouncement))
	mux.HandleFunc("/api/superadmin/system-config", guardSA(deps.SASysConfig.HandleGet))
	mux.HandleFunc("/api/superadmin/system-config/update", guardSA(deps.SASysConfig.HandleUpdate))
	mux.HandleFunc("/api/superadmin/support", guardSA(deps.SASupport.HandleList))
	mux.HandleFunc("/api/superadmin/support/resolve", guardSA(deps.SASupport.HandleResolve))
	mux.HandleFunc("/api/superadmin/support/impersonate", guardSA(deps.SASupport.HandleImpersonate))
	mux.HandleFunc("/api/superadmin/security", guardSA(deps.SASecurity.HandleOverview))
	mux.HandleFunc("/api/superadmin/security/policy", guardSA(deps.SASecurity.HandleUpdatePolicy))
	mux.HandleFunc("/api/superadmin/security/unblock-ip", guardSA(deps.SASecurity.HandleUnblockIP))
	mux.HandleFunc("/api/superadmin/security/api-keys", guardSA(deps.SASecurity.HandleCreateAPIKey))
	mux.HandleFunc("/api/superadmin/security/api-keys/toggle", guardSA(deps.SASecurity.HandleToggleAPIKey))
	mux.HandleFunc("/api/superadmin/team", guardSA(deps.SATeam.HandleList))
	mux.HandleFunc("/api/superadmin/team/invite", guardSA(deps.SATeam.HandleInvite))
	mux.HandleFunc("/api/superadmin/team/toggle-status", guardSA(deps.SATeam.HandleToggleStatus))
	mux.HandleFunc("/api/superadmin/audit-logs", guardSA(deps.SAAuditLogs.HandleOverview))

	return withCORS(cfg.FrontendOrigin, mux)
}

func withCORS(allowedOrigin string, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", allowedOrigin)
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Minutly-Secret")
		w.Header().Set("Access-Control-Allow-Credentials", "true")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}
