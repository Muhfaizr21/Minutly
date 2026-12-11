package meetings

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"strings"

	"minutly-backend/config"
	userModel "minutly-backend/models/user"
	"minutly-backend/views"
)

// MeetingsController manages tenant-scoped meeting creation, summary edits, comments, sharing, and sync.
type MeetingsController struct {
	repo *userModel.PostgresUserModel
}

func NewMeetingsController(repo *userModel.PostgresUserModel) *MeetingsController {
	return &MeetingsController{repo: repo}
}

func (c *MeetingsController) HandleCollection(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		c.HandleList(w, r)
	case http.MethodPost:
		c.HandleCreate(w, r)
	default:
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
	}
}

func (c *MeetingsController) HandleList(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	pg := views.ParsePagination(r, 20)
	folder := strings.TrimSpace(r.URL.Query().Get("folder"))

	items, total, err := c.repo.ListMeetingsPaginated(
		claims.WorkspaceID,
		pg.Limit,
		pg.Offset,
		pg.Search,
		folder,
		pg.Filter,
		pg.Extra,
	)
	if err != nil {
		log.Printf("[ListMeetingsPaginated] ws=%s err=%v", claims.WorkspaceID, err)
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat daftar rapat terpaginasi")
		return
	}

	views.OK(w, "Daftar rapat dimuat", views.PaginatedResult[userModel.MeetingDTO]{
		Items:      items,
		Pagination: views.BuildPaginationMeta(pg.Page, pg.Limit, total),
	})
}

func (c *MeetingsController) HandleCreate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())

	var req struct {
		Title           string `json:"title"`
		Folder          string `json:"folder"`
		Tag             string `json:"tag"`
		Language        string `json:"language"`
		TemplateName    string `json:"templateName"`
		DurationMinutes int    `json:"durationMinutes"`
		SourceType      string `json:"sourceType"`
		RawTranscript   string `json:"rawTranscript"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		views.Fail(w, http.StatusBadRequest, "Payload JSON tidak valid")
		return
	}
	req.Title = strings.TrimSpace(req.Title)
	if len(req.Title) < 3 {
		views.Fail(w, http.StatusBadRequest, "Judul rapat minimal 3 karakter")
		return
	}

	created, err := c.repo.CreateMeeting(userModel.CreateMeetingInput{
		WorkspaceID:     claims.WorkspaceID,
		CreatedByUserID: claims.UserID,
		Title:           req.Title,
		Folder:          req.Folder,
		Tag:             req.Tag,
		Language:        req.Language,
		TemplateName:    req.TemplateName,
		DurationMinutes: req.DurationMinutes,
		SourceType:      req.SourceType,
		RawTranscript:   req.RawTranscript,
	})
	if err != nil {
		if errors.Is(err, userModel.ErrQuotaExceeded) || errors.Is(err, userModel.ErrFileDurationExceeded) {
			views.Fail(w, http.StatusBadRequest, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal menyimpan dan memproses rapat")
		return
	}

	views.Created(w, "Rapat berhasil diproses dan disimpan", created)
}

func (c *MeetingsController) HandleRetry(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		MeetingID string `json:"meetingId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.MeetingID) == "" {
		views.Fail(w, http.StatusBadRequest, "meetingId wajib diisi")
		return
	}
	if err := c.repo.RetryMeeting(claims.WorkspaceID, claims.UserID, req.MeetingID); err != nil {
		if errors.Is(err, userModel.ErrMeetingNotFound) {
			views.Fail(w, http.StatusNotFound, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal memproses ulang rapat")
		return
	}
	views.OK(w, "Rapat berhasil diproses ulang", nil)
}

func (c *MeetingsController) HandleUpdateSummary(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		MeetingID string   `json:"meetingId"`
		SummaryMd string   `json:"summaryMd"`
		Decisions []string `json:"decisions"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.MeetingID) == "" {
		views.Fail(w, http.StatusBadRequest, "Payload update ringkasan tidak valid")
		return
	}
	if err := c.repo.UpdateMeetingSummary(claims.WorkspaceID, claims.UserID, req.MeetingID, req.SummaryMd, req.Decisions); err != nil {
		if errors.Is(err, userModel.ErrMeetingNotFound) {
			views.Fail(w, http.StatusNotFound, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal menyimpan perubahan ringkasan")
		return
	}
	views.OK(w, "Ringkasan & keputusan rapat diperbarui", nil)
}

func (c *MeetingsController) HandleResummarize(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		MeetingID       string `json:"meetingId"`
		NewTemplateName string `json:"newTemplateName"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.MeetingID) == "" || strings.TrimSpace(req.NewTemplateName) == "" {
		views.Fail(w, http.StatusBadRequest, "meetingId dan newTemplateName wajib diisi")
		return
	}
	if err := c.repo.ResummarizeMeeting(claims.WorkspaceID, claims.UserID, req.MeetingID, req.NewTemplateName); err != nil {
		if errors.Is(err, userModel.ErrMeetingNotFound) {
			views.Fail(w, http.StatusNotFound, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal merangkum ulang rapat")
		return
	}
	views.OK(w, "Notulen berhasil disusun ulang", nil)
}

func (c *MeetingsController) HandleRenameSpeaker(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		MeetingID        string `json:"meetingId"`
		FromSpeakerLabel string `json:"fromSpeakerLabel"`
		NewSpeakerName   string `json:"newSpeakerName"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.MeetingID) == "" || strings.TrimSpace(req.NewSpeakerName) == "" {
		views.Fail(w, http.StatusBadRequest, "meetingId, fromSpeakerLabel, dan newSpeakerName wajib diisi")
		return
	}
	if err := c.repo.BulkRenameSpeaker(claims.WorkspaceID, claims.UserID, req.MeetingID, req.FromSpeakerLabel, strings.TrimSpace(req.NewSpeakerName)); err != nil {
		if errors.Is(err, userModel.ErrMeetingNotFound) {
			views.Fail(w, http.StatusNotFound, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal mengganti nama pembicara")
		return
	}
	views.OK(w, "Label pembicara berhasil diperbarui", nil)
}

func (c *MeetingsController) HandleAddComment(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		MeetingID    string `json:"meetingId"`
		Text         string `json:"text"`
		TimestampSec *int   `json:"timestampSec"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.MeetingID) == "" || strings.TrimSpace(req.Text) == "" {
		views.Fail(w, http.StatusBadRequest, "meetingId dan komentar wajib diisi")
		return
	}
	comment, err := c.repo.AddMeetingComment(claims.WorkspaceID, claims.UserID, req.MeetingID, strings.TrimSpace(req.Text), req.TimestampSec)
	if err != nil {
		if errors.Is(err, userModel.ErrMeetingNotFound) {
			views.Fail(w, http.StatusNotFound, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal menambahkan komentar")
		return
	}
	views.Created(w, "Komentar ditambahkan", comment)
}

func (c *MeetingsController) HandleUpdateShare(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		MeetingID string                       `json:"meetingId"`
		Config    userModel.ShareLinkConfigDTO `json:"config"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.MeetingID) == "" {
		views.Fail(w, http.StatusBadRequest, "meetingId dan konfigurasi share wajib diisi")
		return
	}
	if err := c.repo.UpdateShareConfig(claims.WorkspaceID, claims.UserID, req.MeetingID, req.Config); err != nil {
		if errors.Is(err, userModel.ErrMeetingNotFound) {
			views.Fail(w, http.StatusNotFound, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal memperbarui tautan publik")
		return
	}
	views.OK(w, "Pengaturan tautan publik disimpan", nil)
}

func (c *MeetingsController) HandleSync(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		MeetingID string `json:"meetingId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.MeetingID) == "" {
		views.Fail(w, http.StatusBadRequest, "meetingId wajib diisi")
		return
	}
	if err := c.repo.SyncMeetingToIntegrations(claims.WorkspaceID, claims.UserID, req.MeetingID); err != nil {
		if errors.Is(err, userModel.ErrIntegrationBlocked) {
			views.Fail(w, http.StatusForbidden, err.Error())
			return
		}
		if errors.Is(err, userModel.ErrMeetingNotFound) {
			views.Fail(w, http.StatusNotFound, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal menyinkronkan notulen")
		return
	}
	views.OK(w, "Notulen & Action Items berhasil disinkronkan", nil)
}
