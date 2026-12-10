package config

import (
	"database/sql"
	"log"
	"os"
	"time"

	"github.com/joho/godotenv"
	_ "github.com/lib/pq"
)

// AppConfig holds runtime environment configuration for the Minutly API.
type AppConfig struct {
	AppEnv            string
	AppPort           string
	FrontendOrigin    string
	DatabaseURL       string
	JWTSecret         string
	N8NWebhookBaseURL string
	N8NWebhookSecret  string
}

// Load reads backend/.env (when present) and returns validated defaults.
func Load() AppConfig {
	_ = godotenv.Load()

	return AppConfig{
		AppEnv:            getEnvOrDefault("APP_ENV", "development"),
		AppPort:           getEnvOrDefault("APP_PORT", "8080"),
		FrontendOrigin:    getEnvOrDefault("FRONTEND_ORIGIN", "http://localhost:3000"),
		DatabaseURL:       getEnvOrDefault("DATABASE_URL", "postgres://muhfaiizr@localhost:5432/minutly?sslmode=disable"),
		JWTSecret:         getEnvOrDefault("JWT_SECRET", "dev_minutly_jwt_secret"),
		N8NWebhookBaseURL: getEnvOrDefault("N8N_WEBHOOK_BASE_URL", "http://localhost:5678"),
		N8NWebhookSecret:  getEnvOrDefault("N8N_WEBHOOK_SECRET", "dev_minutly_n8n_secret"),
	}
}

// ConnectPostgres opens and verifies a PostgreSQL connection pool.
func ConnectPostgres(databaseURL string) (*sql.DB, error) {
	db, err := sql.Open("postgres", databaseURL)
	if err != nil {
		return nil, err
	}

	db.SetMaxOpenConns(20)
	db.SetMaxIdleConns(5)
	db.SetConnMaxLifetime(30 * time.Minute)

	if err := db.Ping(); err != nil {
		_ = db.Close()
		return nil, err
	}

	log.Println("Connected to PostgreSQL database (minutly)")
	return db, nil
}

func getEnvOrDefault(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return fallback
}
