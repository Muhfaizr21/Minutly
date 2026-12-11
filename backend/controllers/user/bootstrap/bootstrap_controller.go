package bootstrap

import (
	"log"
	"net/http"

	"minutly-backend/config"
	userModel "minutly-backend/models/user"
	"minutly-backend/views"
)

// BootstrapController serves the authenticated workspace snapshot for the User space.
type BootstrapController struct {
	repo *userModel.PostgresUserModel
}

func NewBootstrapController(repo *userModel.PostgresUserModel) *BootstrapController {
	return &BootstrapController{repo: repo}
}

func (c *BootstrapController) HandleBootstrap(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}

	claims, ok := config.ClaimsFromContext(r.Context())
	if !ok {
		views.Fail(w, http.StatusUnauthorized, "Sesi tidak ditemukan")
		return
	}

	data, err := c.repo.LoadBootstrap(claims.WorkspaceID, claims.UserID, claims.ReadOnly, claims.Impersonating)
	if err != nil {
		log.Printf("[LoadBootstrap] ws=%s user=%s err=%v", claims.WorkspaceID, claims.UserID, err)
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat data workspace dari PostgreSQL")
		return
	}

	views.OK(w, "Data workspace berhasil dimuat", data)
}
