package superadmin

import (
	"strings"

	saModel "minutly-backend/models/superadmin"
)

// TenantWorkspaceDTO matches the frontend TenantWorkspace contract.
type TenantWorkspaceDTO struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	Initials     string `json:"initials"`
	OwnerEmail   string `json:"ownerEmail"`
	Plan         string `json:"plan"`
	UsedMinutes  int    `json:"usedMinutes"`
	LimitMinutes int    `json:"limitMinutes"`
	MembersCount int    `json:"membersCount"`
	Status       string `json:"status"`
	LastJobError string `json:"lastJobError,omitempty"`
}

func PresentWorkspaces(records []saModel.TenantWorkspaceRecord) []TenantWorkspaceDTO {
	out := make([]TenantWorkspaceDTO, 0, len(records))
	for _, rec := range records {
		out = append(out, TenantWorkspaceDTO{
			ID:           rec.ID,
			Name:         rec.Name,
			Initials:     buildInitials(rec.Name),
			OwnerEmail:   rec.OwnerEmail,
			Plan:         formatPlanLabel(rec.PlanID),
			UsedMinutes:  rec.UsedMinutes,
			LimitMinutes: rec.LimitMinutes,
			MembersCount: rec.MembersCount,
			Status:       formatStatusLabel(rec.Status),
			LastJobError: rec.LastJobError,
		})
	}
	return out
}

func buildInitials(name string) string {
	parts := strings.Fields(strings.TrimSpace(name))
	if len(parts) == 0 {
		return "WS"
	}
	if len(parts) == 1 {
		runes := []rune(parts[0])
		if len(runes) >= 2 {
			return strings.ToUpper(string(runes[:2]))
		}
		return strings.ToUpper(string(runes))
	}
	first := []rune(parts[0])[0]
	second := []rune(parts[1])[0]
	return strings.ToUpper(string([]rune{first, second}))
}

func formatPlanLabel(planID string) string {
	switch strings.ToLower(planID) {
	case "pro":
		return "Pro"
	case "team":
		return "Team"
	default:
		return "Free"
	}
}

func formatStatusLabel(status string) string {
	if strings.ToLower(status) == "suspended" {
		return "Ditangguhkan"
	}
	return "Aktif"
}
