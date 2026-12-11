package main

import (
	"log"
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
	"minutly-backend/models"
	authModel "minutly-backend/models/auth"
	saModel "minutly-backend/models/superadmin"
	userModel "minutly-backend/models/user"
	"minutly-backend/routes"
)

func main() {
	cfg := config.Load()

	db, err := config.ConnectPostgres(cfg.DatabaseURL, cfg.DBMaxOpenConns, cfg.DBMaxIdleConns)
	if err != nil {
		log.Fatalf("Gagal terhubung ke PostgreSQL: %v", err)
	}
	defer db.Close()

	if err := config.EnsureDefaultAccounts(db); err != nil {
		log.Fatalf("Gagal menyiapkan migrasi & seed akun default: %v", err)
	}

	cache := config.ConnectRedis(cfg.RedisURL)
	defer func() {
		_ = cache.Close()
	}()

	tokenService := config.NewHMACTokenService(cfg.JWTSecret)
	workspaceModel := models.NewWorkspaceModel(db)
	authRepo := authModel.NewPostgresAuthModel(db)
	userRepo := userModel.NewPostgresUserModel(db)
	saWorkspaceRepo := saModel.NewPostgresWorkspaceAdminModel(db)
	saPlansRepo := saModel.NewPostgresPlansModel(db)
	saFinanceRepo := saModel.NewPostgresFinanceModel(db)
	saOpsRepo := saModel.NewPostgresOpsModel(db)

	handler := routes.Register(cfg, routes.Dependencies{
		DB:     db,
		Tokens: tokenService,
		Cache:  cache,

		API:      controllers.NewAPIController(workspaceModel),
		Login:    authCtrl.NewLoginController(authRepo, tokenService),
		Register: authCtrl.NewRegisterController(authRepo, tokenService),
		PubShare: pubShareCtrl.NewShareController(userRepo),

		UserBootstrap:    uBootCtrl.NewBootstrapController(userRepo),
		UserMeetings:     uMeetingsCtrl.NewMeetingsController(userRepo),
		UserTodos:        uTodosCtrl.NewTodosController(userRepo),
		UserCalendar:     uCalCtrl.NewCalendarController(userRepo),
		UserTemplates:    uTplCtrl.NewTemplatesController(userRepo),
		UserIntegrations: uIntCtrl.NewIntegrationsController(userRepo),
		UserTeam:         uTeamCtrl.NewTeamController(userRepo),
		UserBilling:      uBillingCtrl.NewBillingController(userRepo),
		UserSettings:     uSettingsCtrl.NewSettingsController(userRepo),

		SASummary:      saSummaryCtrl.NewSummaryController(saOpsRepo),
		SADashboard:    saDashCtrl.NewDashboardController(saOpsRepo),
		SAWorkspaces:   saWorkspacesCtrl.NewWorkspacesController(saWorkspaceRepo),
		SAPlans:        saPlansCtrl.NewPlansController(saPlansRepo),
		SAFinance:      saFinanceCtrl.NewFinanceController(saFinanceRepo),
		SAPipeline:     saPipeCtrl.NewPipelineController(saOpsRepo),
		SAAiCost:       saAiCostCtrl.NewAiCostController(saOpsRepo),
		SAPrompts:      saPromptsCtrl.NewPromptsController(saOpsRepo),
		SAScheduler:    saSchedCtrl.NewSchedulerController(saOpsRepo),
		SAIntegrations: saIntCtrl.NewIntegrationsController(saOpsRepo),
		SAStorage:      saStorageCtrl.NewStorageController(saOpsRepo),
		SAReleases:     saReleasesCtrl.NewReleasesController(saOpsRepo),
		SASysConfig:    saSysCtrl.NewSysConfigController(saOpsRepo),
		SASupport:      saSupportCtrl.NewSupportController(saOpsRepo, tokenService),
		SASecurity:     saSecCtrl.NewSecurityController(saOpsRepo),
		SATeam:         saTeamCtrl.NewTeamController(saOpsRepo),
		SAAuditLogs:    saAuditCtrl.NewAuditLogsController(saOpsRepo),
	})

	addr := ":" + cfg.AppPort
	log.Printf("Minutly Golang MVC API berjalan di http://localhost%s (CORS origin: %s)", addr, cfg.FrontendOrigin)
	if err := http.ListenAndServe(addr, handler); err != nil {
		log.Fatalf("Server berhenti: %v", err)
	}
}
