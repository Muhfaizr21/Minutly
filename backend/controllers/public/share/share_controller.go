package share

import (
	"errors"
	"net/http"
	"strings"

	userModel "minutly-backend/models/user"
	"minutly-backend/views"
)

// ShareController serves read-only public meeting notes backed by PostgreSQL.
type ShareController struct {
	repo *userModel.PostgresUserModel
}

func NewShareController(repo *userModel.PostgresUserModel) *ShareController {
	return &ShareController{repo: repo}
}

func (c *ShareController) HandleGetPublicShare(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	meetingID := strings.TrimSpace(r.URL.Query().Get("id"))
	pin := strings.TrimSpace(r.URL.Query().Get("pin"))
	if meetingID == "" {
		views.Fail(w, http.StatusBadRequest, "Parameter id rapat wajib disertakan")
		return
	}

	payload, err := c.repo.GetPublicShare(meetingID, pin)
	if err != nil {
		if errors.Is(err, userModel.ErrShareNotFound) {
			views.Fail(w, http.StatusNotFound, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat notulen publik")
		return
	}

	views.OK(w, "Notulen publik dimuat", payload)
}
