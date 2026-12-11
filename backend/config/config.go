package config

import (
	"database/sql"
	"log"
	"os"
	"strconv"
	"strings"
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
	DBMaxOpenConns    int
	DBMaxIdleConns    int
	RedisURL          string
	RateLimitAuthRPM  int
	RateLimitAPIRPM   int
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
		DatabaseURL:       getEnvOrDefault("DATABASE_URL", "postgres://muhfaiizr@localhost:6432/minutly?sslmode=disable"),
		DBMaxOpenConns:    getEnvIntOrDefault("DB_MAX_OPEN_CONNS", 50),
		DBMaxIdleConns:    getEnvIntOrDefault("DB_MAX_IDLE_CONNS", 15),
		RedisURL:          getEnvOrDefault("REDIS_URL", "redis://localhost:6379/0"),
		RateLimitAuthRPM:  getEnvIntOrDefault("RATE_LIMIT_AUTH_RPM", 30),
		RateLimitAPIRPM:   getEnvIntOrDefault("RATE_LIMIT_API_RPM", 300),
		JWTSecret:         getEnvOrDefault("JWT_SECRET", "dev_minutly_jwt_secret"),
		N8NWebhookBaseURL: getEnvOrDefault("N8N_WEBHOOK_BASE_URL", "http://localhost:5678"),
		N8NWebhookSecret:  getEnvOrDefault("N8N_WEBHOOK_SECRET", "dev_minutly_n8n_secret"),
	}
}

// ConnectPostgres opens and verifies a PostgreSQL / PgBouncer connection pool.
func ConnectPostgres(databaseURL string, poolCfg ...int) (*sql.DB, error) {
	maxOpen := 50
	maxIdle := 15
	if len(poolCfg) >= 1 && poolCfg[0] > 0 {
		maxOpen = poolCfg[0]
	}
	if len(poolCfg) >= 2 && poolCfg[1] > 0 {
		maxIdle = poolCfg[1]
	}

	dsn := normalizePgBouncerDSN(databaseURL)
	db, err := sql.Open("postgres", dsn)
	if err != nil {
		return nil, err
	}

	db.SetMaxOpenConns(maxOpen)
	db.SetMaxIdleConns(maxIdle)
	db.SetConnMaxLifetime(15 * time.Minute)
	db.SetConnMaxIdleTime(5 * time.Minute)

	if err := db.Ping(); err != nil {
		_ = db.Close()
		return nil, err
	}

	log.Printf("Connected to PostgreSQL pool (maxOpen=%d, maxIdle=%d)", maxOpen, maxIdle)
	return db, nil
}

func getEnvOrDefault(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return fallback
}

func getEnvIntOrDefault(key string, fallback int) int {
	raw := os.Getenv(key)
	if raw == "" {
		return fallback
	}
	parsed, err := strconv.Atoi(raw)
	if err != nil || parsed <= 0 {
		return fallback
	}
	return parsed
}

// normalizePgBouncerDSN enables lib/pq binary_parameters=yes for PgBouncer transaction-pooling safety.
func normalizePgBouncerDSN(dsn string) string {
	trimmed := strings.TrimSpace(dsn)
	if strings.Contains(trimmed, "binary_parameters=") {
		return trimmed
	}
	sep := "?"
	if strings.Contains(trimmed, "?") {
		sep = "&"
	}
	return trimmed + sep + "binary_parameters=yes"
}
