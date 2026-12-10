# System Architecture — Minutly

**Versi:** 1.0  
**Stack Utama:** Next.js (App Router) · Golang (MVC REST API) · PostgreSQL · Object Storage (S3 / Cloudflare R2) · n8n (`v2.38.7`)

---

## 1. Gambaran Umum Arsitektur

Minutly memisahkan tanggung jawab antara **UI**, **Core Business Logic & Data**, **Heavy Storage**, dan **AI/Integration Orchestration**:

1. **Frontend (`frontend/` — Next.js):** Menangani antarmuka User & Superadmin, state UI, audio player, editor notulen, papan Kanban To-Do, serta upload file langsung ke Object Storage menggunakan *Presigned URL*.
2. **Backend (`backend/` — Golang MVC):** Menjadi *Single Source of Truth* untuk autentikasi (JWT), otorisasi role (`user`, `workspace_admin`, `superadmin`), validasi kuota, manajemen database, pembuatan *Presigned URL*, dan pemicu/penerima callback dari **n8n**.
3. **n8n (Workflow Engine):** Menjalankan orkestrasi proses panjang secara *asynchronous* (Speech-to-Text + Diarization, LLM Structured Extraction, distribusi ke Notion/Slack/Trello/Docs, dan Cron Reminder harian).
4. **PostgreSQL:** Menyimpan data relasional multi-tenant (`workspaces`, `users`, `meetings`, `transcripts`, `todos`, `integrations`, `job_logs`, `plans`, `audit_logs`).
5. **Object Storage (S3 / Cloudflare R2):** Menyimpan file audio/video berukuran besar agar tidak membebani server Golang maupun payload webhook n8n.

---

## 2. Diagram Arsitektur Sistem

```mermaid
flowchart LR
    User["User / Superadmin Browser"] -->|"HTTPS / REST API"| Next["Next.js Frontend"]
    User -->|"Direct Upload (Presigned URL)"| Storage["Object Storage (S3 / R2)"]
    Next -->|"Auth, CRUD, Trigger"| GoAPI["Golang MVC Backend"]
    GoAPI -->|"SQL Queries"| DB[("PostgreSQL")]
    GoAPI -->|"Generate Presigned URL"| Storage
    GoAPI -->|"Webhook Trigger (Async)"| N8N["n8n Workflow Engine"]
    N8N -->|"Fetch Audio"| Storage
    N8N -->|"STT + Diarization"| STT["Deepgram / Whisper API"]
    N8N -->|"Structured JSON Output"| LLM["Gemini / OpenAI API"]
    N8N -->|"Push Notes & Tasks"| Ext["Notion / Slack / Trello / GDocs / Email"]
    N8N -->|"Callback Result / Error Logs"| GoAPI
```

---

## 3. Struktur Folder Backend Golang (Konsep MVC)

Sesuai struktur yang sudah disiapkan di `backend/`:

```text
backend/
├── config/         # Koneksi DB, env loader, config Storage (S3/R2), & secret n8n
├── models/         # Struct entitas & query database (User, Workspace, Meeting, Todo, JobLog)
├── views/          # Formatter JSON response standar (success, error, pagination, DTO)
├── controllers/    # Handler HTTP: validasi input, cek kuota, panggil model & trigger n8n
└── routes/         # Definisi endpoint API & middleware (Auth JWT, Role Guard, Webhook Secret)
```

*Catatan:* Pada arsitektur REST API, folder `views/` berfungsi sebagai **Response Presenter / Serializer** agar seluruh output JSON dari backend konsisten.

---

## 4. Alur Data Utama (End-to-End Pipeline)

### 4.1. Alur Upload & Pemrosesan Rapat (Asynchronous)

```mermaid
sequenceDiagram
    participant U as User (Next.js)
    participant G as Golang Backend
    participant S as Object Storage (R2/S3)
    participant N as n8n Workflow
    participant AI as STT & LLM

    U->>G: 1. POST /api/meetings/upload-url (cek kuota)
    G-->>U: 2. Return Presigned URL + meeting_id
    U->>S: 3. Upload file audio/video langsung ke Storage
    U->>G: 4. POST /api/meetings/:id/process
    G->>G: Buat job_log (status: queued)
    G->>N: 5. Trigger Webhook n8n (meeting_id, audio_url, template, callback_url)
    N-->>G: 6. Return 202 Accepted (langsung selesai)
    N->>S: 7. Download / Stream audio via Presigned URL
    N->>AI: 8. Transkripsi + Diarization -> Ekstraksi Notulen & To-Do JSON
    N->>G: 9. POST /api/webhooks/n8n/meeting-result (header: X-Webhook-Secret)
    G->>G: Simpan transkrip, notulen, todos, potong kuota, update status: completed
```

### 4.2. Alur To-Do & Integrasi Eksternal
1. **Ekstraksi Otomatis:** Hasil JSON dari LLM pada Workflow 1 berisi array `action_items[]` (`title`, `assignee_name`, `due_date`, `priority`, `timestamp_sec`). Golang menyimpannya ke tabel `todos` dengan referensi `meeting_id`.
2. **Distribusi / Sync:**
   - Jika `auto_sync = true` atau user klik tombol **`Send to Integrations`**, Golang mengirim payload notulen + `todos` + **token OAuth user** (diambil & didekripsi oleh Golang) ke **Workflow 2 n8n**.
   - n8n menggunakan node **HTTP Request** dinamis memakai token user tersebut untuk menulis ke Notion/Slack/Trello/Google Docs, lalu mengirim status sync kembali ke Golang.
3. **Daily Reminder (Cron):**
   - **Workflow 3 n8n** berjalan setiap hari pukul `08:00`.
   - Memanggil endpoint internal Golang `GET /api/internal/todos/due-soon` untuk mengambil daftar To-Do yang jatuh tempo hari ini/besok, lalu mengirim notifikasi ke Email/Slack/WhatsApp.

---

## 5. Desain Skema Database Inti (PostgreSQL)

| Tabel | Kolom Kunci & Fungsi |
| :--- | :--- |
| `workspaces` | `id`, `name`, `plan_id`, `quota_minutes_limit`, `quota_minutes_used`, `status` |
| `users` | `id`, `workspace_id`, `name`, `email`, `password_hash`, `role` (`superadmin`, `admin`, `member`), `timezone` |
| `meetings` | `id`, `workspace_id`, `created_by`, `title`, `audio_url`, `duration_sec`, `language`, `template_id`, `status`, `summary_md`, `decisions_json` |
| `transcript_segments` | `id`, `meeting_id`, `speaker_label`, `speaker_name`, `start_sec`, `end_sec`, `text` |
| `todos` | `id`, `workspace_id`, `meeting_id`, `title`, `assignee_id`, `assignee_name`, `due_date`, `priority`, `status` (`todo`, `in_progress`, `done`), `timestamp_sec`, `sync_status` |
| `integrations` | `id`, `workspace_id`, `provider` (`notion`, `slack`, `trello`, `gdocs`), `encrypted_token`, `target_config_json`, `auto_sync` |
| `templates` | `id`, `workspace_id` (`NULL` = global preset), `name`, `system_prompt`, `is_active` |
| `job_logs` | `id`, `meeting_id`, `workspace_id`, `n8n_execution_id`, `stage`, `status`, `error_message`, `ai_cost_usd`, `created_at` |
| `plans` | `id`, `name`, `price_idr`, `monthly_minutes`, `max_file_minutes`, `retention_days`, `allow_integrations` |
| `financial_ledger` | `id`, `entry_type` (`income`, `expense`, `refund`), `category`, `workspace_id`, `payment_channel`, `gross_amount_idr`, `tax_idr`, `net_amount_idr`, `status`, `notes`, `recorded_at` |
| `storage_objects` | `id`, `workspace_id`, `meeting_id`, `object_key`, `size_bytes`, `is_orphan`, `expires_at` |
| `feature_flags` | `id`, `flag_key`, `is_enabled`, `rollout_scope`, `whitelist_workspace_ids_json` |
| `announcements` | `id`, `title`, `message`, `alert_type`, `target_role`, `starts_at`, `ends_at`, `is_active` |
| `support_tickets` | `id`, `workspace_id`, `reporter_id`, `category`, `meeting_id`, `priority`, `status`, `impersonation_expires_at` |
| `admin_roles` | `id`, `user_id`, `admin_role` (`root_owner`, `devops`, `finance`, `support`), `permissions_json`, `two_factor_enabled` |
| `api_keys` | `id`, `name`, `key_prefix`, `key_hash`, `rate_limit_rpm`, `is_active`, `last_used_at` |
| `audit_logs` | `id`, `actor_id`, `action`, `target_type`, `target_id`, `reason`, `severity`, `metadata_json`, `created_at` |
| `coupons` | `id`, `code`, `discount_percent`, `max_uses`, `used_count`, `status`, `created_at` |
| `system_settings` | `setting_key`, `setting_value`, `updated_at` (`maintenance_mode`, `max_file_mb`, `block_disposable_email`) |
| `cron_schedules` | `id`, `code`, `name`, `schedule_label`, `timezone_breakdown`, `sent_today`, `failed_today`, `is_paused` |
| `reminder_logs` | `id`, `workspace_id`, `pic_email`, `channel`, `timezone`, `status`, `sent_at` |
| `oauth_providers` | `id`, `provider`, `client_id_preview`, `enabled` |
| `blocked_ips` | `id`, `ip_address`, `reason`, `attempts`, `blocked_at` |
| `user_sync_logs` | `id`, `workspace_id`, `meeting_id`, `meeting_title`, `workflow`, `provider`, `status`, `detail`, `created_at` |
| `quota_requests` | `id`, `workspace_id`, `requested_minutes`, `reason`, `status`, `created_at` |
| `meeting_comments` | `id`, `meeting_id`, `author_id`, `timestamp_sec`, `text`, `created_at` |
| `calendar_events` | `id`, `workspace_id`, `title`, `starts_at`, `ends_at`, `platform`, `calendar_source`, `meeting_url`, `template_name`, `auto_join` |

---

## 6. Keamanan, Autentikasi & Isolasi Ruang (`Superadmin` vs `User`)
1. **Middleware Backend (`backend/routes/middleware.go`):**
   - `RequireSuperadmin`: memvalidasi JWT Bearer `role == "superadmin"`, memastikan `!claims.Impersonating` dan `users.is_active == TRUE` untuk seluruh endpoint `/api/superadmin/*` (menolak User biasa dengan `403 Forbidden`).
   - `RequireUserWorkspace`: memvalidasi JWT Bearer `role IN ("admin", "member")` (atau token Impersonasi Read-Only), memblokir `superadmin` non-impersonasi (`403 Forbidden`), memvalidasi `workspaces.status == 'active'`, menolak mutasi bila `ReadOnly == true`, serta menghormati `system_settings.maintenance_mode`.
   - Seluruh query tenant pada `models/user/` wajib difilter dengan `workspace_id = claims.WorkspaceID`.
2. **Isolasi Ruang Frontend:**
   - `SuperadminLayoutShell` (`role === "superadmin"`) dan `UserLayoutShell` (`role !== "superadmin"` atau sesi Impersonasi Read-Only aktif) dipisahkan tanpa shortcut lintas role di Topbar User.
3. **Mode Eksekusi Internal (Tanpa n8n Eksternal):**
   - Selama integrasi webhook n8n belum dihubungkan, pemrosesan notulen, ekstraksi `todos`, `job_logs`, `storage_objects`, `user_sync_logs`, cron `WF-3`/`WF-4`, serta pencatatan upgrade paket ke `financial_ledger` dijalankan secara native oleh controller & model Golang MVC terhadap PostgreSQL.

---

## 7. Spesifikasi 4 Workflow n8n

| Workflow | Trigger | Tanggung Jawab |
| :--- | :--- | :--- |
| **WF-1: `Process Meeting`** | Webhook (`POST /webhook/process-meeting`) | Ambil audio -> STT + Diarization -> Panggil LLM pakai `system_prompt` -> Kirim hasil JSON ke callback Golang. |
| **WF-2: `Distribute & Sync`** | Webhook (`POST /webhook/distribute`) | Terima notulen/todos + token dinamis -> Push ke Notion / Slack / Trello / GDocs -> Update status sync ke Golang. |
| **WF-3: `Daily To-Do Reminder`** | Schedule Trigger (Setiap 08:00) | Fetch To-Do mendekati deadline dari Golang -> Kirim pengingat ke Email/Slack/WhatsApp. |
| **WF-4: `Error & Retry Handler`** | Error Trigger (dari WF-1 & WF-2) | Tangkap stack/error message -> Kirim ke endpoint Golang untuk dicatat di `job_logs` (tampil di Superadmin Pipeline Monitor). |

---

## 8. Kontrak Keamanan & Komunikasi Golang <-> n8n
1. **Webhook Authentication:** Setiap request dari Golang ke n8n dan callback dari n8n ke Golang wajib menyertakan header `X-Minutly-Secret` yang divalidasi di middleware `routes/`.
2. **Multi-Tenant Token Security:** n8n **tidak** menyimpan kredensial OAuth milik user di *n8n Credentials Store*. Token disimpan terenkripsi (AES-256) di PostgreSQL dan hanya dikirim sementara saat eksekusi WF-2 berlangsung.
3. **Idempotency:** Callback endpoint di Golang memeriksa status `meeting_id` agar pemanggilan ulang (*retry*) tidak memotong kuota menit user dua kali.
