# Indexing Audit & Infrastructure Scaling — Minutly

Dokumen ini mencatat hasil **Indexing Audit PostgreSQL**, konfigurasi **PgBouncer Transaction Pooling**, **Redis Caching & Rate Limiting**, **Server-Side Pagination**, dan skenario **k6 Load Testing** untuk membawa Minutly siap menuju skala besar.

---

## 1. Indexing Audit (PostgreSQL)

### Temuan Kritis Sebelum Optimasi
1. **Hanya 5 indeks sekunder** pada 27 tabel relasional.
2. **Anti-pattern UUID cast (`WHERE id::text = $1` / `WHERE workspace_id::text = $1`)** pada `middleware.go` dan query bootstrap menyebabkan PostgreSQL memaksa **`Seq Scan`** alih-alih menggunakan Primary Key atau B-Tree Index saat volume baris membesar.

### Perbaikan yang Diterapkan ([schema.sql](../backend/config/schema.sql) & [seed.go](../backend/config/seed.go))
- **Optimasi Query:** Query middleware (`resolveUserActive`, `resolveWorkspaceStatus`) dan bootstrap / pagination (`loadMeetings`, `loadTodos`, `loadComments`, `loadInvoices`) sekarang menggunakan parameter tervalidasi `$1::uuid` agar planner langsung memilih **`Index Scan`**.
- **30 Indeks Baru (Komposit & Fungsional):**
  - `idx_users_email_lower` pada `users (LOWER(email))` — mempercepat Login & Register *case-insensitive*.
  - `idx_users_workspace_role` pada `users (workspace_id, is_active, role, created_at)`.
  - `idx_workspaces_created` dan `idx_workspaces_plan_status`.
  - `idx_meetings_ws_created`, `idx_meetings_ws_status`, `idx_meetings_ws_folder` — menghilangkan operasi *filesort* pada pagination rapat.
  - `idx_transcript_segments_meeting_start` & `idx_meeting_comments_meeting_created`.
  - `idx_todos_ws_created`, `idx_todos_ws_status_due`, `idx_todos_assignee_status`.
  - `idx_calendar_events_ws_starts`, `idx_integrations_ws_conn`, `idx_templates_ws_active`.
  - `idx_job_logs_status_created`, `idx_job_logs_meeting`.
  - `idx_financial_ledger_recorded`, `idx_financial_ledger_type_recorded`, `idx_financial_ledger_ws_type_status`.
  - `idx_storage_objects_ws_orphan`, `idx_support_tickets_status_created`, `idx_support_tickets_ws_created`.
  - `idx_audit_logs_severity_created`, `idx_audit_logs_actor_created`, `idx_audit_logs_target_created`.
  - `idx_reminder_logs_sent`, `idx_quota_requests_status_created`, `idx_quota_requests_ws_created`, `idx_announcements_active_starts`.

---

## 2. PgBouncer Connection Pooling ([docker-compose.yml](../docker-compose.yml) & [pgbouncer.ini](../infra/pgbouncer/pgbouncer.ini))

- **Endpoint Pool:** `localhost:6432` meneruskan ke PostgreSQL `5432`.
- **Pool Mode:** `transaction` (`max_client_conn = 1000`, `default_pool_size = 40`, `min_pool_size = 10`, `reserve_pool_size = 10`).
- **Prepared Statements:** `max_prepared_statements = 200` untuk kompatibilitas penuh dengan driver Golang `database/sql` + `lib/pq`.
- **Pool Aplikasi Golang:** `DB_MAX_OPEN_CONNS=50`, `DB_MAX_IDLE_CONNS=15` di [config.go](../backend/config/config.go).

---

## 3. Redis Cache & Rate Limiter ([redis.go](../backend/config/redis.go) & [middleware.go](../backend/routes/middleware.go))

- **Middleware Auth/Workspace Cache:**
  - `minutly:mw:user:<userID>` (TTL `30s`) — menghindari query DB `users.is_active` pada setiap request.
  - `minutly:mw:ws:<workspaceID>` (TTL `30s`) — menghindari query DB `workspaces.status` pada setiap request.
  - `minutly:mw:setting:maintenance_mode` (TTL `15s`).
  - **Cache Invalidation Instan:** Dipanggil saat `ToggleSuspend` workspace, `ToggleAdminStatus`, `RemoveTeamMember`, dan `UpdateSystemConfig`.
- **Distributed Rate Limiter (Lua Atomic Script):**
  - Endpoint Auth (`/api/auth/login`, `/api/auth/register`): default `30 RPM` (`RATE_LIMIT_AUTH_RPM`).
  - Endpoint API User/Superadmin/Public: default `300 RPM` (`RATE_LIMIT_API_RPM`).
  - Mengembalikan header standar `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, serta `429 Too Many Requests` + `Retry-After` ketika melebihi kuota.

---

## 4. Server-Side Pagination & Bounded Bootstrap

- **Helper Terpusat:** [pagination.go](../backend/views/pagination.go) (`page`, `limit` maksimal 100, `q`, filter status/severity/type/plan).
- **Endpoint Terpaginasi:**
  - `GET /api/superadmin/workspaces?page=1&limit=20&q=&plan=`
  - `GET /api/superadmin/finance?period=Bulanan&page=1&limit=20&type=&q=`
  - `GET /api/superadmin/pipeline?page=1&limit=20&status=`
  - `GET /api/superadmin/audit-logs?page=1&limit=20&severity=`
  - `GET /api/user/meetings?page=1&limit=20&q=&folder=&status=&tag=`
  - `GET /api/user/todos?page=1&limit=20&q=&status=&priority=`
- **Bounded Bootstrap:** `LoadBootstrap` membatasi slice awal (`50` meetings beserta segmennya saja, `100` todos, `100` comments, `50` invoices) agar payload tidak membengkak tak terbatas.
