package routes

import (
	"net/http"

	"minutly-backend/config"
	"minutly-backend/controllers"
	authCtrl "minutly-backend/controllers/auth"
)

// Register mounts all REST API routes and applies CORS middleware for Next.js.
func Register(
	cfg config.AppConfig,
	apiCtrl *controllers.APIController,
	loginCtrl *authCtrl.LoginController,
	registerCtrl *authCtrl.RegisterController,
) http.Handler {
	mux := http.NewServeMux()

	mux.HandleFunc("/api/health", apiCtrl.Health)
	mux.HandleFunc("/api/workspace/summary", apiCtrl.WorkspaceSummary)
	mux.HandleFunc("/api/auth/login", loginCtrl.HandleLogin)
	mux.HandleFunc("/api/auth/register", registerCtrl.HandleRegister)
	mux.HandleFunc("/api/auth/me", loginCtrl.HandleMe)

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
