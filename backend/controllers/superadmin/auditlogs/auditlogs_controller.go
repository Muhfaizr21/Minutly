package auditlogs

import (
	"net/http"

	saModel "minutly-backend/models/superadmin"
	"minutly-backend/views"
)

type AuditLogsController struct {
	repo *saModel.PostgresOpsModel
}

func NewAuditLogsController(repo *saModel.PostgresOpsModel) *AuditLogsController {
	return &AuditLogsController{repo: repo}
}

func (c *AuditLogsController) HandleOverview(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	pg := views.ParsePagination(r, 20)
	data, err := c.repo.GetAuditLogsOverviewPaginated(pg.Filter, pg.Page, pg.Limit)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat log audit dari PostgreSQL")
		return
	}
	views.OK(w, "Log audit dimuat", data)
}
