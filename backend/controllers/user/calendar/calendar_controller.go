package calendar

import (
	"encoding/json"
	"net/http"
	"strings"

	"minutly-backend/config"
	userModel "minutly-backend/models/user"
	"minutly-backend/views"
)

// CalendarController manages workspace meeting schedules and Auto-Join toggles.
type CalendarController struct {
	repo *userModel.PostgresUserModel
}

func NewCalendarController(repo *userModel.PostgresUserModel) *CalendarController {
	return &CalendarController{repo: repo}
}

func (c *CalendarController) HandleCreate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		Title        string `json:"title"`
		DateLabel    string `json:"dateLabel"`
		TimeRange    string `json:"timeRange"`
		Platform     string `json:"platform"`
		MeetingURL   string `json:"meetingUrl"`
		TemplateName string `json:"templateName"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.Title) == "" || strings.TrimSpace(req.MeetingURL) == "" {
		views.Fail(w, http.StatusBadRequest, "Judul rapat dan meetingUrl wajib diisi")
		return
	}
	if err := c.repo.AddCalendarEvent(userModel.CreateCalendarEventInput{
		WorkspaceID:  claims.WorkspaceID,
		Title:        strings.TrimSpace(req.Title),
		DateLabel:    req.DateLabel,
		TimeRange:    req.TimeRange,
		Platform:     req.Platform,
		MeetingURL:   strings.TrimSpace(req.MeetingURL),
		TemplateName: req.TemplateName,
	}); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal menambahkan jadwal kalender")
		return
	}
	views.Created(w, "Jadwal rapat & Auto-Join Bot ditambahkan", nil)
}

func (c *CalendarController) HandleToggleAutoJoin(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		EventID string `json:"eventId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.EventID) == "" {
		views.Fail(w, http.StatusBadRequest, "eventId wajib diisi")
		return
	}
	if err := c.repo.ToggleCalendarAutoJoin(claims.WorkspaceID, req.EventID); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mengubah status Auto-Join")
		return
	}
	views.OK(w, "Status Auto-Join diperbarui", nil)
}

func (c *CalendarController) HandleToggleSource(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		Source string `json:"source"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.Source) == "" {
		views.Fail(w, http.StatusBadRequest, "source (google/outlook) wajib diisi")
		return
	}
	if err := c.repo.ToggleCalendarSource(claims.WorkspaceID, req.Source); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mengubah koneksi kalender")
		return
	}
	views.OK(w, "Koneksi kalender diperbarui", nil)
}
