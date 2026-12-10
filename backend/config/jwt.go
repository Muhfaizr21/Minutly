package config

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"strings"
	"time"
)

type claimsContextKeyType string

const claimsContextKey claimsContextKeyType = "minutly_auth_claims"

// ContextWithClaims attaches verified JWT claims to a request context.
func ContextWithClaims(ctx context.Context, claims TokenClaims) context.Context {
	return context.WithValue(ctx, claimsContextKey, claims)
}

// ClaimsFromContext retrieves verified JWT claims injected by auth middleware.
func ClaimsFromContext(ctx context.Context) (TokenClaims, bool) {
	claims, ok := ctx.Value(claimsContextKey).(TokenClaims)
	return claims, ok
}

var (
	ErrInvalidToken = errors.New("token tidak valid")
	ErrExpiredToken = errors.New("sesi token sudah kedaluwarsa")
)

// TokenClaims represents authenticated session claims inside the JWT payload.
type TokenClaims struct {
	UserID        string `json:"sub"`
	WorkspaceID   string `json:"wid"`
	Email         string `json:"email"`
	Role          string `json:"role"`
	ReadOnly      bool   `json:"ro,omitempty"`
	Impersonating bool   `json:"imp,omitempty"`
	IssuedAt      int64  `json:"iat"`
	ExpiresAt     int64  `json:"exp"`
}

// TokenService defines JWT signing and verification contract (DIP).
type TokenService interface {
	Sign(userID, workspaceID, email, role string, ttl time.Duration) (string, error)
	SignWithOptions(claims TokenClaims, ttl time.Duration) (string, error)
	Verify(token string) (TokenClaims, error)
}

// HMACTokenService implements HS256 JWT signing and verification using stdlib crypto.
type HMACTokenService struct {
	secret []byte
}

func NewHMACTokenService(secret string) *HMACTokenService {
	return &HMACTokenService{secret: []byte(secret)}
}

func (s *HMACTokenService) Sign(userID, workspaceID, email, role string, ttl time.Duration) (string, error) {
	return s.SignWithOptions(TokenClaims{
		UserID:      userID,
		WorkspaceID: workspaceID,
		Email:       email,
		Role:        role,
	}, ttl)
}

func (s *HMACTokenService) SignWithOptions(claims TokenClaims, ttl time.Duration) (string, error) {
	headerJSON, err := json.Marshal(map[string]string{
		"alg": "HS256",
		"typ": "JWT",
	})
	if err != nil {
		return "", err
	}

	now := time.Now().Unix()
	claims.IssuedAt = now
	claims.ExpiresAt = now + int64(ttl.Seconds())

	claimsJSON, err := json.Marshal(claims)
	if err != nil {
		return "", err
	}

	headerPart := base64.RawURLEncoding.EncodeToString(headerJSON)
	claimsPart := base64.RawURLEncoding.EncodeToString(claimsJSON)
	signingInput := headerPart + "." + claimsPart

	sig := computeHMAC(signingInput, s.secret)
	return signingInput + "." + base64.RawURLEncoding.EncodeToString(sig), nil
}

func (s *HMACTokenService) Verify(token string) (TokenClaims, error) {
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		return TokenClaims{}, ErrInvalidToken
	}

	signingInput := parts[0] + "." + parts[1]
	expectedSig := computeHMAC(signingInput, s.secret)
	actualSig, err := base64.RawURLEncoding.DecodeString(parts[2])
	if err != nil || !hmac.Equal(expectedSig, actualSig) {
		return TokenClaims{}, ErrInvalidToken
	}

	payloadBytes, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return TokenClaims{}, ErrInvalidToken
	}

	var claims TokenClaims
	if err := json.Unmarshal(payloadBytes, &claims); err != nil {
		return TokenClaims{}, ErrInvalidToken
	}

	if time.Now().Unix() > claims.ExpiresAt {
		return TokenClaims{}, ErrExpiredToken
	}

	return claims, nil
}

func computeHMAC(input string, secret []byte) []byte {
	mac := hmac.New(sha256.New, secret)
	_, _ = mac.Write([]byte(input))
	return mac.Sum(nil)
}
