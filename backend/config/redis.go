package config

import (
	"context"
	"log"
	"strings"
	"time"

	"github.com/redis/go-redis/v9"
)

// RateLimitDecision describes the outcome of a single Redis rate-limit check.
type RateLimitDecision struct {
	Allowed       bool
	Limit         int
	Remaining     int
	ResetSeconds  int
	RedisEnforced bool
}

// RuntimeCache defines middleware state caching and distributed rate limiting (ISP & DIP).
type RuntimeCache interface {
	Ping(ctx context.Context) error
	StatusLabel(ctx context.Context) string
	Close() error

	GetUserActive(ctx context.Context, userID string) (bool, bool)
	SetUserActive(ctx context.Context, userID string, active bool, ttl time.Duration)
	InvalidateUser(ctx context.Context, userID string)

	GetWorkspaceStatus(ctx context.Context, workspaceID string) (string, bool)
	SetWorkspaceStatus(ctx context.Context, workspaceID string, status string, ttl time.Duration)
	InvalidateWorkspace(ctx context.Context, workspaceID string)

	GetSetting(ctx context.Context, key string) (string, bool)
	SetSetting(ctx context.Context, key, value string, ttl time.Duration)
	InvalidateSetting(ctx context.Context, key string)

	AllowRateLimit(ctx context.Context, bucket, identity string, limit int, window time.Duration) RateLimitDecision
}

var rateLimitLua = redis.NewScript(`
local current = redis.call("INCR", KEYS[1])
if current == 1 then
  redis.call("EXPIRE", KEYS[1], tonumber(ARGV[1]))
end
local ttl = redis.call("TTL", KEYS[1])
return {current, ttl}
`)

// RedisRuntimeCache implements RuntimeCache backed by Redis.
type RedisRuntimeCache struct {
	client *redis.Client
}

// ConnectRedis initializes a pooled Redis client or returns a safe NoopRuntimeCache if unavailable.
func ConnectRedis(redisURL string) RuntimeCache {
	trimmed := strings.TrimSpace(redisURL)
	if trimmed == "" || strings.EqualFold(trimmed, "disabled") {
		log.Println("Redis disabled via config; falling back to direct PostgreSQL middleware checks")
		return NewNoopRuntimeCache()
	}

	opts, err := redis.ParseURL(trimmed)
	if err != nil {
		log.Printf("Invalid REDIS_URL (%v); falling back to NoopRuntimeCache", err)
		return NewNoopRuntimeCache()
	}
	opts.PoolSize = 64
	opts.MinIdleConns = 10
	opts.DialTimeout = 500 * time.Millisecond
	opts.ReadTimeout = 250 * time.Millisecond
	opts.WriteTimeout = 250 * time.Millisecond

	client := redis.NewClient(opts)
	ctx, cancel := context.WithTimeout(context.Background(), 1*time.Second)
	defer cancel()

	if err := client.Ping(ctx).Err(); err != nil {
		log.Printf("Redis unreachable (%v); falling back to NoopRuntimeCache", err)
		_ = client.Close()
		return NewNoopRuntimeCache()
	}

	log.Println("Connected to Redis cache & rate limiter")
	return &RedisRuntimeCache{client: client}
}

func (r *RedisRuntimeCache) Ping(ctx context.Context) error {
	return r.client.Ping(ctx).Err()
}

func (r *RedisRuntimeCache) StatusLabel(ctx context.Context) string {
	if err := r.client.Ping(ctx).Err(); err != nil {
		return "disconnected"
	}
	return "connected"
}

func (r *RedisRuntimeCache) Close() error {
	return r.client.Close()
}

func (r *RedisRuntimeCache) GetUserActive(ctx context.Context, userID string) (bool, bool) {
	val, err := r.client.Get(ctx, "minutly:mw:user:"+userID).Result()
	if err != nil {
		return false, false
	}
	return val == "1", true
}

func (r *RedisRuntimeCache) SetUserActive(ctx context.Context, userID string, active bool, ttl time.Duration) {
	encoded := "0"
	if active {
		encoded = "1"
	}
	_ = r.client.Set(ctx, "minutly:mw:user:"+userID, encoded, ttl).Err()
}

func (r *RedisRuntimeCache) InvalidateUser(ctx context.Context, userID string) {
	if strings.TrimSpace(userID) == "" {
		return
	}
	_ = r.client.Del(ctx, "minutly:mw:user:"+userID).Err()
}

func (r *RedisRuntimeCache) GetWorkspaceStatus(ctx context.Context, workspaceID string) (string, bool) {
	val, err := r.client.Get(ctx, "minutly:mw:ws:"+workspaceID).Result()
	if err != nil {
		return "", false
	}
	return val, true
}

func (r *RedisRuntimeCache) SetWorkspaceStatus(ctx context.Context, workspaceID, status string, ttl time.Duration) {
	_ = r.client.Set(ctx, "minutly:mw:ws:"+workspaceID, status, ttl).Err()
}

func (r *RedisRuntimeCache) InvalidateWorkspace(ctx context.Context, workspaceID string) {
	if strings.TrimSpace(workspaceID) == "" {
		return
	}
	_ = r.client.Del(ctx, "minutly:mw:ws:"+workspaceID).Err()
}

func (r *RedisRuntimeCache) GetSetting(ctx context.Context, key string) (string, bool) {
	val, err := r.client.Get(ctx, "minutly:mw:setting:"+key).Result()
	if err != nil {
		return "", false
	}
	return val, true
}

func (r *RedisRuntimeCache) SetSetting(ctx context.Context, key, value string, ttl time.Duration) {
	_ = r.client.Set(ctx, "minutly:mw:setting:"+key, value, ttl).Err()
}

func (r *RedisRuntimeCache) InvalidateSetting(ctx context.Context, key string) {
	if strings.TrimSpace(key) == "" {
		return
	}
	_ = r.client.Del(ctx, "minutly:mw:setting:"+key).Err()
}

func (r *RedisRuntimeCache) AllowRateLimit(ctx context.Context, bucket, identity string, limit int, window time.Duration) RateLimitDecision {
	if limit <= 0 {
		return RateLimitDecision{Allowed: true, Limit: 0, Remaining: 0, ResetSeconds: 60, RedisEnforced: false}
	}
	windowSec := int(window.Seconds())
	if windowSec <= 0 {
		windowSec = 60
	}

	key := "minutly:rl:" + bucket + ":" + identity
	res, err := rateLimitLua.Run(ctx, r.client, []string{key}, windowSec).Slice()
	if err != nil || len(res) < 2 {
		// Fail open on transient Redis error so traffic is never dropped accidentally.
		return RateLimitDecision{Allowed: true, Limit: limit, Remaining: limit, ResetSeconds: windowSec, RedisEnforced: false}
	}

	current, _ := res[0].(int64)
	ttlSec, _ := res[1].(int64)
	if ttlSec < 0 {
		ttlSec = int64(windowSec)
	}

	remaining := limit - int(current)
	if remaining < 0 {
		remaining = 0
	}

	return RateLimitDecision{
		Allowed:       int(current) <= limit,
		Limit:         limit,
		Remaining:     remaining,
		ResetSeconds:  int(ttlSec),
		RedisEnforced: true,
	}
}

// NoopRuntimeCache provides a safe fallback when Redis is intentionally disabled.
type NoopRuntimeCache struct{}

func NewNoopRuntimeCache() RuntimeCache { return NoopRuntimeCache{} }

func (NoopRuntimeCache) Ping(context.Context) error                              { return nil }
func (NoopRuntimeCache) StatusLabel(context.Context) string                      { return "disabled" }
func (NoopRuntimeCache) Close() error                                            { return nil }
func (NoopRuntimeCache) GetUserActive(context.Context, string) (bool, bool)      { return false, false }
func (NoopRuntimeCache) SetUserActive(context.Context, string, bool, time.Duration) {}
func (NoopRuntimeCache) InvalidateUser(context.Context, string)                  {}
func (NoopRuntimeCache) GetWorkspaceStatus(context.Context, string) (string, bool) {
	return "", false
}
func (NoopRuntimeCache) SetWorkspaceStatus(context.Context, string, string, time.Duration) {}
func (NoopRuntimeCache) InvalidateWorkspace(context.Context, string)                       {}
func (NoopRuntimeCache) GetSetting(context.Context, string) (string, bool)                 { return "", false }
func (NoopRuntimeCache) SetSetting(context.Context, string, string, time.Duration)         {}
func (NoopRuntimeCache) InvalidateSetting(context.Context, string)                         {}
func (NoopRuntimeCache) AllowRateLimit(_ context.Context, _ string, _ string, limit int, window time.Duration) RateLimitDecision {
	return RateLimitDecision{Allowed: true, Limit: limit, Remaining: limit, ResetSeconds: int(window.Seconds()), RedisEnforced: false}
}
