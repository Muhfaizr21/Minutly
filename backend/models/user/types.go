package user

import (
	"errors"
	"strings"
)

var (
	ErrMeetingNotFound      = errors.New("rapat tidak ditemukan")
	ErrTodoNotFound         = errors.New("action item tidak ditemukan")
	ErrIntegrationBlocked   = errors.New("fitur integrasi membutuhkan paket Pro/Team atau dinonaktifkan oleh Superadmin")
	ErrQuotaExceeded        = errors.New("kuota menit bulanan tidak mencukupi")
	ErrFileDurationExceeded = errors.New("durasi file melebihi batas maksimal paket Anda")
	ErrForbiddenAction      = errors.New("aksi hanya diizinkan untuk Admin/Owner workspace")
	ErrCouponInvalid        = errors.New("kode kupon tidak valid atau sudah habis digunakan")
	ErrInvalidPassword      = errors.New("password saat ini tidak cocok")
	ErrShareNotFound        = errors.New("tautan publik notulen tidak ditemukan atau telah dinonaktifkan")
)

type WorkspaceBootstrapData struct {
	CurrentUser        CurrentUserDTO
	Settings           WorkspaceSettingsDTO
	ActivePlan         PlanOptionDTO
	Plans              []PlanOptionDTO
	QuotaUsedMinutes   int
	QuotaLimitMinutes  int
	DailyQuotaSeries   []DailyQuotaPointDTO
	OverviewSeries     map[string][]MeetingOverviewPointDTO
	Meetings           []MeetingDTO
	Comments           []MeetingCommentDTO
	ShareConfigs       map[string]ShareLinkConfigDTO
	Todos              []TodoDTO
	Templates          []TemplateDTO
	Integrations       []IntegrationDTO
	TeamMembers        []TeamMemberDTO
	CalendarEvents     []CalendarEventDTO
	ConnectedCalendars ConnectedCalendarsDTO
	SyncLogs           []SyncLogDTO
	Activities         []ActivityDTO
	Invoices           []InvoiceDTO
	Announcements      []AnnouncementDTO
	FeatureFlags       map[string]bool
	SystemPolicy       SystemPolicyDTO
	QuotaRequests      []QuotaRequestDTO
	SupportTickets     []UserSupportTicketDTO
}

type CurrentUserDTO struct {
	ID            string `json:"id"`
	Name          string `json:"name"`
	Email         string `json:"email"`
	Role          string `json:"role"`
	IsOwner       bool   `json:"isOwner"`
	ReadOnly      bool   `json:"readOnly"`
	Impersonating bool   `json:"impersonating"`
}

type WorkspaceSettingsDTO struct {
	FullName             string `json:"fullName"`
	JobTitle             string `json:"jobTitle"`
	Email                string `json:"email"`
	WorkspaceName        string `json:"workspaceName"`
	DefaultLanguage      string `json:"defaultLanguage"`
	Timezone             string `json:"timezone"`
	DailyReminderEnabled bool   `json:"dailyReminderEnabled"`
	ReminderTime         string `json:"reminderTime"`
	AutoSyncOnComplete   bool   `json:"autoSyncOnComplete"`
}

type PlanOptionDTO struct {
	ID             string   `json:"id"`
	Name           string   `json:"name"`
	PriceIdr       int      `json:"priceIdr"`
	PriceLabel     string   `json:"priceLabel"`
	MonthlyMinutes int      `json:"monthlyMinutes"`
	MaxFileMinutes int      `json:"maxFileMinutes"`
	RetentionDays  int      `json:"retentionDays"`
	Features       []string `json:"features"`
}

type DailyQuotaPointDTO struct {
	Day     string `json:"day"`
	Minutes int    `json:"minutes"`
}

type MeetingOverviewPointDTO struct {
	Date       string `json:"date"`
	Completed  int    `json:"completed"`
	InProgress int    `json:"inProgress"`
	Todo       int    `json:"todo"`
}

type TranscriptSegmentDTO struct {
	ID           string `json:"id"`
	SpeakerLabel string `json:"speakerLabel"`
	SpeakerName  string `json:"speakerName"`
	StartSec     int    `json:"startSec"`
	EndSec       int    `json:"endSec"`
	Text         string `json:"text"`
}

type MeetingDTO struct {
	ID              string                 `json:"id"`
	Title           string                 `json:"title"`
	Folder          string                 `json:"folder"`
	Tag             string                 `json:"tag"`
	DateLabel       string                 `json:"dateLabel"`
	DurationMinutes int                    `json:"durationMinutes"`
	DurationSec     int                    `json:"durationSec"`
	Language        string                 `json:"language"`
	TemplateName    string                 `json:"templateName"`
	Status          string                 `json:"status"`
	SummaryMd       string                 `json:"summaryMd"`
	Decisions       []string               `json:"decisions"`
	Blockers        []string               `json:"blockers"`
	Participants    []string               `json:"participants"`
	Transcript      []TranscriptSegmentDTO `json:"transcript"`
	SyncBadge       string                 `json:"syncBadge"`
	ErrorMessage    string                 `json:"errorMessage,omitempty"`
}

type MeetingCommentDTO struct {
	ID             string `json:"id"`
	MeetingID      string `json:"meetingId"`
	AuthorName     string `json:"authorName"`
	AuthorInitials string `json:"authorInitials"`
	AuthorBg       string `json:"authorBg"`
	TimestampSec   *int   `json:"timestampSec,omitempty"`
	Text           string `json:"text"`
	CreatedAtLabel string `json:"createdAtLabel"`
}

type ShareLinkConfigDTO struct {
	Enabled        bool   `json:"enabled"`
	ExpiryLabel    string `json:"expiryLabel"`
	ShowTranscript bool   `json:"showTranscript"`
	PinCode        string `json:"pinCode"`
}

type TodoDTO struct {
	ID               string `json:"id"`
	MeetingID        string `json:"meetingId"`
	MeetingTitle     string `json:"meetingTitle"`
	TimestampSec     int    `json:"timestampSec"`
	Title            string `json:"title"`
	Description      string `json:"description"`
	CategoryTag      string `json:"categoryTag"`
	AssigneeID       string `json:"assigneeId"`
	AssigneeName     string `json:"assigneeName"`
	AssigneeInitials string `json:"assigneeInitials"`
	AssigneeColor    string `json:"assigneeColor"`
	DueDate          string `json:"dueDate"`
	DueShortLabel    string `json:"dueShortLabel"`
	IsOverdue        bool   `json:"isOverdue"`
	Priority         string `json:"priority"`
	Status           string `json:"status"`
	SyncStatus       string `json:"syncStatus"`
	SyncTarget       string `json:"syncTarget,omitempty"`
	IsMine           bool   `json:"isMine"`
}

type TemplateDTO struct {
	ID            string   `json:"id"`
	Name          string   `json:"name"`
	Description   string   `json:"description"`
	Category      string   `json:"category"`
	Sections      []string `json:"sections"`
	AIInstruction string   `json:"aiInstruction"`
	UsageCount    int      `json:"usageCount"`
}

type IntegrationDTO struct {
	ID            string `json:"id"`
	Provider      string `json:"provider"`
	Category      string `json:"category"`
	Description   string `json:"description"`
	IsConnected   bool   `json:"isConnected"`
	AutoSync      bool   `json:"autoSync"`
	TargetLabel   string `json:"targetLabel"`
	LastSyncAt    string `json:"lastSyncAt"`
	GlobalEnabled bool   `json:"globalEnabled"`
}

type TeamMemberDTO struct {
	ID             string `json:"id"`
	Name           string `json:"name"`
	Title          string `json:"title"`
	Email          string `json:"email"`
	Initials       string `json:"initials"`
	AvatarBg       string `json:"avatarBg"`
	Role           string `json:"role"`
	Presence       string `json:"presence"`
	OpenTodos      int    `json:"openTodos"`
	CompletedTodos int    `json:"completedTodos"`
}

type CalendarEventDTO struct {
	ID                string `json:"id"`
	Title             string `json:"title"`
	DateLabel         string `json:"dateLabel"`
	TimeRange         string `json:"timeRange"`
	Platform          string `json:"platform"`
	CalendarSource    string `json:"calendarSource"`
	MeetingURL        string `json:"meetingUrl"`
	TemplateName      string `json:"templateName"`
	AutoJoin          bool   `json:"autoJoin"`
	ParticipantsCount int    `json:"participantsCount"`
}

type ConnectedCalendarsDTO struct {
	Google  bool `json:"google"`
	Outlook bool `json:"outlook"`
}

type SyncLogDTO struct {
	ID             string `json:"id"`
	MeetingTitle   string `json:"meetingTitle"`
	Workflow       string `json:"workflow"`
	Provider       string `json:"provider"`
	Status         string `json:"status"`
	Detail         string `json:"detail"`
	TimestampLabel string `json:"timestampLabel"`
}

type ActivityDTO struct {
	ID            string `json:"id"`
	ActorName     string `json:"actorName"`
	ActorInitials string `json:"actorInitials"`
	ActorBg       string `json:"actorBg"`
	ActionText    string `json:"actionText"`
	TargetLabel   string `json:"targetLabel"`
	TimeAgo       string `json:"timeAgo"`
}

type InvoiceDTO struct {
	ID        string `json:"id"`
	Date      string `json:"date"`
	PlanName  string `json:"planName"`
	AmountIdr string `json:"amountIdr"`
	Channel   string `json:"channel"`
	Status    string `json:"status"`
}

type AnnouncementDTO struct {
	ID        string `json:"id"`
	Title     string `json:"title"`
	Message   string `json:"message"`
	AlertType string `json:"alertType"`
}

type SystemPolicyDTO struct {
	MaintenanceMode bool   `json:"maintenanceMode"`
	MaxFileMb       int    `json:"maxFileMb"`
	AllowedFormats  string `json:"allowedFormats"`
}

type QuotaRequestDTO struct {
	ID               string `json:"id"`
	RequestedMinutes int    `json:"requestedMinutes"`
	Reason           string `json:"reason"`
	Status           string `json:"status"`
	CreatedAt        string `json:"createdAt"`
}

type UserSupportTicketDTO struct {
	ID        string `json:"id"`
	Category  string `json:"category"`
	Priority  string `json:"priority"`
	Status    string `json:"status"`
	CreatedAt string `json:"createdAt"`
}

type PublicSharePayloadDTO struct {
	RequiresPin    bool        `json:"requiresPin"`
	PinValid       bool        `json:"pinValid"`
	ExpiryLabel    string      `json:"expiryLabel"`
	ShowTranscript bool        `json:"showTranscript"`
	Meeting        *MeetingDTO `json:"meeting,omitempty"`
	Todos          []TodoDTO   `json:"todos,omitempty"`
}

func BuildInitials(name string) string {
	parts := strings.Fields(strings.TrimSpace(name))
	if len(parts) == 0 {
		return "MN"
	}
	if len(parts) == 1 {
		r := []rune(parts[0])
		if len(r) >= 2 {
			return strings.ToUpper(string(r[:2]))
		}
		return strings.ToUpper(string(r))
	}
	return strings.ToUpper(string([]rune{[]rune(parts[0])[0], []rune(parts[1])[0]}))
}

func AvatarColorForSeed(seed string) string {
	palette := []string{
		"bg-orange-500",
		"bg-blue-600",
		"bg-emerald-600",
		"bg-violet-600",
		"bg-rose-500",
		"bg-indigo-500",
	}
	sum := 0
	for _, r := range seed {
		sum += int(r)
	}
	return palette[sum%len(palette)]
}
