package views

import (
	"net/http"
	"strconv"
	"strings"
)

const (
	DefaultPageSize = 20
	MaxPageSize     = 100
)

// PaginationParams holds sanitized server-side pagination and filter parameters.
type PaginationParams struct {
	Page   int
	Limit  int
	Offset int
	Search string
	Filter string
	Extra  string
}

// PaginationMeta provides standard server-side pagination metadata.
type PaginationMeta struct {
	Page       int  `json:"page"`
	Limit      int  `json:"limit"`
	TotalItems int  `json:"totalItems"`
	TotalPages int  `json:"totalPages"`
	HasNext    bool `json:"hasNext"`
	HasPrev    bool `json:"hasPrev"`
}

// PaginatedResult wraps items with PaginationMeta for list endpoints.
type PaginatedResult[T any] struct {
	Items      []T            `json:"items"`
	Pagination PaginationMeta `json:"pagination"`
}

// ParsePagination extracts and bounds page/limit/q/filter from query parameters.
func ParsePagination(r *http.Request, defaultLimit int) PaginationParams {
	if defaultLimit <= 0 || defaultLimit > MaxPageSize {
		defaultLimit = DefaultPageSize
	}
	q := r.URL.Query()

	page := 1
	if raw := strings.TrimSpace(q.Get("page")); raw != "" {
		if parsed, err := strconv.Atoi(raw); err == nil && parsed > 0 {
			page = parsed
		}
	}

	limit := defaultLimit
	if raw := strings.TrimSpace(q.Get("limit")); raw != "" {
		if parsed, err := strconv.Atoi(raw); err == nil && parsed > 0 {
			if parsed > MaxPageSize {
				limit = MaxPageSize
			} else {
				limit = parsed
			}
		}
	}

	filter := strings.TrimSpace(q.Get("filter"))
	if filter == "" {
		filter = strings.TrimSpace(q.Get("status"))
	}
	if filter == "" {
		filter = strings.TrimSpace(q.Get("severity"))
	}
	if filter == "" {
		filter = strings.TrimSpace(q.Get("type"))
	}
	if filter == "" {
		filter = strings.TrimSpace(q.Get("plan"))
	}

	return PaginationParams{
		Page:   page,
		Limit:  limit,
		Offset: (page - 1) * limit,
		Search: strings.TrimSpace(q.Get("q")),
		Filter: filter,
		Extra:  strings.TrimSpace(q.Get("tag")),
	}
}

// BuildPaginationMeta calculates totalPages, hasNext, and hasPrev safely.
func BuildPaginationMeta(page, limit, totalItems int) PaginationMeta {
	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = DefaultPageSize
	}
	totalPages := 1
	if totalItems > 0 {
		totalPages = (totalItems + limit - 1) / limit
	}
	return PaginationMeta{
		Page:       page,
		Limit:      limit,
		TotalItems: totalItems,
		TotalPages: totalPages,
		HasNext:    page < totalPages,
		HasPrev:    page > 1,
	}
}
