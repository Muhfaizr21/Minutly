package todos

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"minutly-backend/config"
	userModel "minutly-backend/models/user"
	"minutly-backend/views"
)

// TodosController handles tenant-scoped Action Items creation, Kanban moves, and bulk actions.
type TodosController struct {
	repo *userModel.PostgresUserModel
}

func NewTodosController(repo *userModel.PostgresUserModel) *TodosController {
	return &TodosController{repo: repo}
}

func (c *TodosController) HandleCollection(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		c.HandleList(w, r)
	case http.MethodPost:
		c.HandleCreate(w, r)
	default:
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
	}
}

func (c *TodosController) HandleList(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	pg := views.ParsePagination(r, 20)
	priority := strings.TrimSpace(r.URL.Query().Get("priority"))

	items, total, err := c.repo.ListTodosPaginated(
		claims.WorkspaceID,
		claims.UserID,
		pg.Limit,
		pg.Offset,
		pg.Search,
		pg.Filter,
		priority,
	)
	if err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memuat daftar Action Items terpaginasi")
		return
	}

	views.OK(w, "Daftar Action Items dimuat", views.PaginatedResult[userModel.TodoDTO]{
		Items:      items,
		Pagination: views.BuildPaginationMeta(pg.Page, pg.Limit, total),
	})
}

func (c *TodosController) HandleCreate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		Title       string `json:"title"`
		Description string `json:"description"`
		MeetingID   string `json:"meetingId"`
		AssigneeID  string `json:"assigneeId"`
		DueDate     string `json:"dueDate"`
		Priority    string `json:"priority"`
		Status      string `json:"status"`
		CategoryTag string `json:"categoryTag"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.Title) == "" {
		views.Fail(w, http.StatusBadRequest, "Judul Action Item wajib diisi")
		return
	}
	if err := c.repo.CreateTodo(userModel.CreateTodoInput{
		WorkspaceID: claims.WorkspaceID,
		UserID:      claims.UserID,
		Title:       strings.TrimSpace(req.Title),
		Description: strings.TrimSpace(req.Description),
		MeetingID:   req.MeetingID,
		AssigneeID:  req.AssigneeID,
		DueDate:     req.DueDate,
		Priority:    req.Priority,
		Status:      req.Status,
		CategoryTag: req.CategoryTag,
	}); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal menambahkan Action Item")
		return
	}
	views.Created(w, "Action Item berhasil dibuat", nil)
}

func (c *TodosController) HandleUpdateStatus(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		TodoID string `json:"todoId"`
		Status string `json:"status"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.TodoID) == "" || strings.TrimSpace(req.Status) == "" {
		views.Fail(w, http.StatusBadRequest, "todoId dan status wajib diisi")
		return
	}
	if err := c.repo.UpdateTodoStatus(claims.WorkspaceID, claims.UserID, req.TodoID, req.Status); err != nil {
		if errors.Is(err, userModel.ErrTodoNotFound) {
			views.Fail(w, http.StatusNotFound, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal memperbarui status Action Item")
		return
	}
	views.OK(w, "Status Action Item diperbarui", nil)
}

func (c *TodosController) HandleBulkDone(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		TodoIDs []string `json:"todoIds"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || len(req.TodoIDs) == 0 {
		views.Fail(w, http.StatusBadRequest, "todoIds wajib diisi")
		return
	}
	if err := c.repo.BulkMarkTodosDone(claims.WorkspaceID, claims.UserID, req.TodoIDs); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal memperbarui massal Action Items")
		return
	}
	views.OK(w, "Action Items ditandai selesai", nil)
}

func (c *TodosController) HandleBulkAssign(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		TodoIDs    []string `json:"todoIds"`
		AssigneeID string   `json:"assigneeId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || len(req.TodoIDs) == 0 || strings.TrimSpace(req.AssigneeID) == "" {
		views.Fail(w, http.StatusBadRequest, "todoIds dan assigneeId wajib diisi")
		return
	}
	if err := c.repo.BulkAssignTodos(claims.WorkspaceID, claims.UserID, req.TodoIDs, req.AssigneeID); err != nil {
		views.Fail(w, http.StatusInternalServerError, "Gagal mengalihkan PIC Action Items")
		return
	}
	views.OK(w, "PIC Action Items diperbarui", nil)
}

func (c *TodosController) HandleBulkSync(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		views.Fail(w, http.StatusMethodNotAllowed, "Method tidak diizinkan")
		return
	}
	claims, _ := config.ClaimsFromContext(r.Context())
	var req struct {
		TodoIDs []string `json:"todoIds"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || len(req.TodoIDs) == 0 {
		views.Fail(w, http.StatusBadRequest, "todoIds wajib diisi")
		return
	}
	if err := c.repo.BulkSyncTodos(claims.WorkspaceID, claims.UserID, req.TodoIDs); err != nil {
		if errors.Is(err, userModel.ErrIntegrationBlocked) {
			views.Fail(w, http.StatusForbidden, err.Error())
			return
		}
		views.Fail(w, http.StatusInternalServerError, "Gagal menyinkronkan Action Items")
		return
	}
	views.OK(w, "Action Items berhasil disinkronkan", nil)
}
