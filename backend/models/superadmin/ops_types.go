package superadmin

import (
	"fmt"
	"strings"
	"time"
)

type SummaryBadgeDTO struct {
	FailedJobsCount   int    `json:"failedJobsCount"`
	OpenTicketsCount  int    `json:"openTicketsCount"`
	PendingQuotaCount int    `json:"pendingQuotaCount"`
	MaintenanceMode   bool   `json:"maintenanceMode"`
	AdminName         string `json:"adminName"`
	AdminInitials     string `json:"adminInitials"`
}

type DashboardOverviewDTO struct {
	Period              string                  `json:"period"`
	PlanCounts          PlanCountsDTO           `json:"planCounts"`
	StageCounts         StageCountsDTO          `json:"stageCounts"`
	TotalWorkspaces     int                     `json:"totalWorkspaces"`
	TotalSignups        int                     `json:"totalSignups"`
	FailedJobsToday     int                     `json:"failedJobsToday"`
	TotalMrrIdr         int64                   `json:"totalMrrIdr"`
	TotalAiCostUsd      float64                 `json:"totalAiCostUsd"`
	CompletedJobsTotal  int                     `json:"completedJobsTotal"`
	QueuedJobsTotal     int                     `json:"queuedJobsTotal"`
	FailedJobsTotal     int                     `json:"failedJobsTotal"`
	JobTrends           []DashboardTrendPoint   `json:"jobTrends"`
	ProviderCosts       []ProviderCostPoint     `json:"providerCosts"`
	TopWorkspaces       []TopWorkspacePointDTO  `json:"topWorkspaces"`
	ScheduledCrons      []ScheduledCronEventDTO `json:"scheduledCrons"`
	RecentJobs          []PipelineJobDTO        `json:"recentJobs"`
	PendingQuotaRequests []QuotaRequestItemDTO  `json:"pendingQuotaRequests"`
	MonthlyRevenueSeries []SimpleSparkPoint     `json:"monthlyRevenueSeries"`
	DailyCostSeries      []SimpleSparkPoint     `json:"dailyCostSeries"`
}

type PlanCountsDTO struct {
	Free int `json:"free"`
	Pro  int `json:"pro"`
	Team int `json:"team"`
}

type StageCountsDTO struct {
	Transcribing int `json:"transcribing"`
	Summarizing  int `json:"summarizing"`
	Distributing int `json:"distributing"`
}

type DashboardTrendPoint struct {
	Day       string `json:"day"`
	Completed int    `json:"completed"`
	Queued    int    `json:"queued"`
	Failed    int    `json:"failed"`
}

type ProviderCostPoint struct {
	Name    string `json:"name"`
	Percent int    `json:"percent"`
}

type TopWorkspacePointDTO struct {
	Name     string `json:"name"`
	Initials string `json:"initials"`
	Score    int    `json:"score"`
	Minutes  int    `json:"minutes"`
	Color    string `json:"color"`
}

type ScheduledCronEventDTO struct {
	ID           string `json:"id"`
	Title        string `json:"title"`
	ScheduleTime string `json:"scheduleTime"`
	ExtraCount   string `json:"extraCount"`
	WorkflowCode string `json:"workflowCode"`
}

type SimpleSparkPoint struct {
	V float64 `json:"v"`
}

type QuotaRequestItemDTO struct {
	ID               string `json:"id"`
	WorkspaceID      string `json:"workspaceId"`
	Workspace        string `json:"workspace"`
	Owner            string `json:"owner"`
	RequestedMinutes int    `json:"requestedMinutes"`
	RequestText      string `json:"requestText"`
	Reason           string `json:"reason"`
	Initials         string `json:"initials"`
	AvatarBg         string `json:"avatarBg"`
}

type PipelineJobDTO struct {
	ID            string `json:"id"`
	WorkspaceName string `json:"workspaceName"`
	MeetingTitle  string `json:"meetingTitle"`
	AudioDuration string `json:"audioDuration"`
	Stage         string `json:"stage"`
	Status        string `json:"status"`
	ErrorMessage  string `json:"errorMessage,omitempty"`
	Timestamp     string `json:"timestamp"`
}

type PipelineDailyPointDTO struct {
	Hour    string `json:"hour"`
	Success int    `json:"success"`
	Failed  int    `json:"failed"`
}

type PageMetaDTO struct {
	Page       int  `json:"page"`
	Limit      int  `json:"limit"`
	TotalItems int  `json:"totalItems"`
	TotalPages int  `json:"totalPages"`
	HasNext    bool `json:"hasNext"`
	HasPrev    bool `json:"hasPrev"`
}

func buildPageMeta(page, limit, total int) PageMetaDTO {
	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = 20
	}
	totalPages := 1
	if total > 0 {
		totalPages = (total + limit - 1) / limit
	}
	return PageMetaDTO{
		Page:       page,
		Limit:      limit,
		TotalItems: total,
		TotalPages: totalPages,
		HasNext:    page < totalPages,
		HasPrev:    page > 1,
	}
}

type PipelineOverviewDTO struct {
	DailySeries []PipelineDailyPointDTO `json:"dailySeries"`
	Jobs        []PipelineJobDTO        `json:"jobs"`
	Pagination  PageMetaDTO             `json:"pagination"`
}

type AiCostRowDTO struct {
	ID         string  `json:"id"`
	Workspace  string  `json:"workspace"`
	Plan       string  `json:"plan"`
	SttMinutes int     `json:"sttMinutes"`
	LlmTokensK int     `json:"llmTokensK"`
	ApiCostUsd float64 `json:"apiCostUsd"`
	RevenueUsd float64 `json:"revenueUsd"`
}

type MasterPromptDTO struct {
	ID            string `json:"id"`
	Name          string `json:"name"`
	TargetPlan    string `json:"targetPlan"`
	Model         string `json:"model"`
	PromptPreview string `json:"promptPreview"`
	UsageCount    int    `json:"usageCount"`
	IsActive      bool   `json:"isActive"`
}

type CronJobConfigDTO struct {
	ID                string `json:"id"`
	Code              string `json:"code"`
	Name              string `json:"name"`
	ScheduleLabel     string `json:"scheduleLabel"`
	TimezoneBreakdown string `json:"timezoneBreakdown"`
	SentToday         int    `json:"sentToday"`
	FailedToday       int    `json:"failedToday"`
	IsPaused          bool   `json:"isPaused"`
}

type ReminderDeliveryLogDTO struct {
	ID        string `json:"id"`
	Workspace string `json:"workspace"`
	PicEmail  string `json:"picEmail"`
	Channel   string `json:"channel"`
	Timezone  string `json:"timezone"`
	Status    string `json:"status"`
	SentAt    string `json:"sentAt"`
}

type SchedulerOverviewDTO struct {
	Crons           []CronJobConfigDTO       `json:"crons"`
	TimezoneSeries  []map[string]interface{} `json:"timezoneSeries"`
	DeliveryLogs    []ReminderDeliveryLogDTO `json:"deliveryLogs"`
}

type OAuthProviderDTO struct {
	ID                  string `json:"id"`
	Provider            string `json:"provider"`
	ClientIdPreview     string `json:"clientIdPreview"`
	ConnectedWorkspaces int    `json:"connectedWorkspaces"`
	ExpiredTokens       int    `json:"expiredTokens"`
	Enabled             bool   `json:"enabled"`
}

type TenantTokenErrorDTO struct {
	ID          string `json:"id"`
	Workspace   string `json:"workspace"`
	OwnerEmail  string `json:"ownerEmail"`
	Provider    string `json:"provider"`
	ErrorReason string `json:"errorReason"`
	FailedAt    string `json:"failedAt"`
	Notified    bool   `json:"notified"`
}

type IntegrationsOverviewDTO struct {
	Providers            []OAuthProviderDTO    `json:"providers"`
	TokenErrors          []TenantTokenErrorDTO `json:"tokenErrors"`
	WebhookSecretPreview string                `json:"webhookSecretPreview"`
}

type StorageWorkspaceDTO struct {
	ID             string  `json:"id"`
	Workspace      string  `json:"workspace"`
	Plan           string  `json:"plan"`
	FilesCount     int     `json:"filesCount"`
	UsedGb         float64 `json:"usedGb"`
	LimitGb        float64 `json:"limitGb"`
	OrphanFiles    int     `json:"orphanFiles"`
	OldestFileDate string  `json:"oldestFileDate"`
}

type StorageOverviewDTO struct {
	Workspaces   []StorageWorkspaceDTO `json:"workspaces"`
	FreeDays     int                   `json:"freeDays"`
	ProDays      int                   `json:"proDays"`
	TeamDays     int                   `json:"teamDays"`
}

type FeatureFlagDTO struct {
	ID           string `json:"id"`
	Key          string `json:"key"`
	Label        string `json:"label"`
	Description  string `json:"description"`
	RolloutScope string `json:"rolloutScope"`
	Enabled      bool   `json:"enabled"`
}

type BroadcastAnnouncementDTO struct {
	ID         string `json:"id"`
	Title      string `json:"title"`
	Message    string `json:"message"`
	AlertType  string `json:"alertType"`
	TargetRole string `json:"targetRole"`
	Active     bool   `json:"active"`
}

type ReleasesOverviewDTO struct {
	Flags         []FeatureFlagDTO           `json:"flags"`
	Announcements []BroadcastAnnouncementDTO `json:"announcements"`
}

type ServiceHealthDTO struct {
	ID        string `json:"id"`
	Service   string `json:"service"`
	Endpoint  string `json:"endpoint"`
	LatencyMs int64  `json:"latencyMs"`
	Status    string `json:"status"`
}

type SystemConfigDTO struct {
	MaintenanceMode bool               `json:"maintenanceMode"`
	MaxFileMb       int                `json:"maxFileMb"`
	AllowedFormats  string             `json:"allowedFormats"`
	Services        []ServiceHealthDTO `json:"services"`
}

type SupportTicketDTO struct {
	ID             string `json:"id"`
	WorkspaceID    string `json:"workspaceId"`
	Workspace      string `json:"workspace"`
	Reporter       string `json:"reporter"`
	Category       string `json:"category"`
	JobID          string `json:"jobId"`
	TechnicalTrace string `json:"technicalTrace"`
	Priority       string `json:"priority"`
	Status         string `json:"status"`
}

type BlockedIpDTO struct {
	ID        string `json:"id"`
	IpAddress string `json:"ipAddress"`
	Reason    string `json:"reason"`
	Attempts  int    `json:"attempts"`
	BlockedAt string `json:"blockedAt"`
}

type PartnerApiKeyDTO struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	Prefix       string `json:"prefix"`
	RateLimitRpm int    `json:"rateLimitRpm"`
	LastUsed     string `json:"lastUsed"`
	Active       bool   `json:"active"`
	PlainKey     string `json:"plainKey,omitempty"`
}

type SecurityOverviewDTO struct {
	BlockDisposableEmail bool               `json:"blockDisposableEmail"`
	MaxUploadsPerHour    int                `json:"maxUploadsPerHour"`
	BlockedIps           []BlockedIpDTO     `json:"blockedIps"`
	ApiKeys              []PartnerApiKeyDTO `json:"apiKeys"`
}

type InternalAdminUserDTO struct {
	ID               string `json:"id"`
	Name             string `json:"name"`
	Email            string `json:"email"`
	Role             string `json:"role"`
	TwoFactorEnabled bool   `json:"twoFactorEnabled"`
	LastLoginIp      string `json:"lastLoginIp"`
	Status           string `json:"status"`
}

type AuditLogDTO struct {
	ID        string `json:"id"`
	Actor     string `json:"actor"`
	Action    string `json:"action"`
	Target    string `json:"target"`
	Reason    string `json:"reason"`
	Severity  string `json:"severity"`
	CreatedAt string `json:"createdAt"`
}

type AuditSeverityDayDTO struct {
	Day      string `json:"day"`
	Info     int    `json:"info"`
	Warning  int    `json:"warning"`
	Critical int    `json:"critical"`
}

type AuditLogsOverviewDTO struct {
	Series     []AuditSeverityDayDTO `json:"series"`
	Logs       []AuditLogDTO         `json:"logs"`
	Pagination PageMetaDTO           `json:"pagination"`
}

func wibLocation() *time.Location {
	loc, err := time.LoadLocation("Asia/Jakarta")
	if err != nil {
		return time.FixedZone("WIB", 7*3600)
	}
	return loc
}

func initialsOf(name string) string {
	parts := strings.Fields(strings.TrimSpace(name))
	if len(parts) == 0 {
		return "WS"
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

func formatRelTime(t time.Time) string {
	d := time.Since(t)
	if d < time.Minute {
		return "Baru saja"
	}
	if d < time.Hour {
		return fmt.Sprintf("%dm lalu", int(d.Minutes()))
	}
	if d < 24*time.Hour {
		return fmt.Sprintf("%dj lalu", int(d.Hours()))
	}
	return t.In(wibLocation()).Format("02 Jan 2006")
}

func mapStageLabel(st string) string {
	switch strings.ToLower(st) {
	case "uploading":
		return "Uploading"
	case "transcribing":
		return "Transcribing"
	case "distributing":
		return "Distributing"
	default:
		return "Summarizing"
	}
}

func mapJobStatusLabel(st string) string {
	switch strings.ToLower(st) {
	case "completed":
		return "Berhasil"
	case "failed":
		return "Gagal"
	default:
		return "Diproses"
	}
}

func mapPlanLabel(planID string) string {
	switch strings.ToLower(planID) {
	case "team":
		return "Team"
	case "pro":
		return "Pro"
	default:
		return "Free"
	}
}
