package main

import (
	"log"
	"net/http"

	"minutly-backend/config"
	"minutly-backend/controllers"
	authCtrl "minutly-backend/controllers/auth"
	"minutly-backend/models"
	authModel "minutly-backend/models/auth"
	"minutly-backend/routes"
)

func main() {
	cfg := config.Load()

	db, err := config.ConnectPostgres(cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("Gagal terhubung ke PostgreSQL: %v", err)
	}
	defer db.Close()

	if err := config.EnsureDefaultAccounts(db); err != nil {
		log.Fatalf("Gagal menyiapkan seed akun default: %v", err)
	}

	tokenService := config.NewHMACTokenService(cfg.JWTSecret)
	workspaceModel := models.NewWorkspaceModel(db)
	authRepo := authModel.NewPostgresAuthModel(db)

	apiController := controllers.NewAPIController(workspaceModel)
	loginController := authCtrl.NewLoginController(authRepo, tokenService)
	registerController := authCtrl.NewRegisterController(authRepo, tokenService)

	handler := routes.Register(cfg, apiController, loginController, registerController)

	addr := ":" + cfg.AppPort
	log.Printf("Minutly Golang MVC API berjalan di http://localhost%s (CORS origin: %s)", addr, cfg.FrontendOrigin)
	if err := http.ListenAndServe(addr, handler); err != nil {
		log.Fatalf("Server berhenti: %v", err)
	}
}
