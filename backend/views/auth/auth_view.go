package auth

import (
	authModel "minutly-backend/models/auth"
)

// AuthUserDTO exposes safe user metadata to clients without password hashes.
type AuthUserDTO struct {
	ID            string `json:"id"`
	WorkspaceID   string `json:"workspaceId"`
	WorkspaceName string `json:"workspaceName"`
	Name          string `json:"name"`
	Email         string `json:"email"`
	Role          string `json:"role"`
	JobTitle      string `json:"jobTitle"`
	Timezone      string `json:"timezone"`
}

// AuthSessionDTO represents the login/register response payload.
type AuthSessionDTO struct {
	AccessToken string      `json:"accessToken"`
	RedirectTo  string      `json:"redirectTo"`
	User        AuthUserDTO `json:"user"`
}

func PresentUser(rec authModel.AuthUserRecord) AuthUserDTO {
	return AuthUserDTO{
		ID:            rec.ID,
		WorkspaceID:   rec.WorkspaceID,
		WorkspaceName: rec.WorkspaceName,
		Name:          rec.Name,
		Email:         rec.Email,
		Role:          rec.Role,
		JobTitle:      rec.JobTitle,
		Timezone:      rec.Timezone,
	}
}

func PresentSession(rec authModel.AuthUserRecord, accessToken string) AuthSessionDTO {
	redirectTo := "/dashboard"
	if rec.Role == "superadmin" {
		redirectTo = "/superadmin"
	}

	return AuthSessionDTO{
		AccessToken: accessToken,
		RedirectTo:  redirectTo,
		User:        PresentUser(rec),
	}
}
