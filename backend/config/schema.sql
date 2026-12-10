-- ============================================================================
-- Minutly PostgreSQL Schema (Single Source of Truth: docs/ARCHITECTURE.md)
-- Database: minutly | Port: 5432 | Encoding: UTF8
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Paket Langganan (plans)
CREATE TABLE IF NOT EXISTS plans (
    id                  TEXT PRIMARY KEY,
    name                TEXT NOT NULL,
    price_idr           INTEGER NOT NULL DEFAULT 0,
    monthly_minutes     INTEGER NOT NULL,
    max_file_minutes    INTEGER NOT NULL,
    retention_days      INTEGER NOT NULL,
    allow_integrations  BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tenant / Workspace (workspaces)
CREATE TABLE IF NOT EXISTS workspaces (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                TEXT NOT NULL,
    plan_id             TEXT NOT NULL REFERENCES plans(id) ON UPDATE CASCADE,
    quota_minutes_limit INTEGER NOT NULL DEFAULT 120,
    quota_minutes_used  INTEGER NOT NULL DEFAULT 0,
    status              TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Pengguna (users)
CREATE TABLE IF NOT EXISTS users (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name                TEXT NOT NULL,
    email               TEXT NOT NULL UNIQUE,
    password_hash       TEXT NOT NULL,
    role                TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('superadmin', 'admin', 'member')),
    job_title           TEXT NOT NULL DEFAULT 'Team Member',
    timezone            TEXT NOT NULL DEFAULT 'Asia/Jakarta',
    default_language    TEXT NOT NULL DEFAULT 'Auto',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Template Notulen & Prompt AI (templates)
CREATE TABLE IF NOT EXISTS templates (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    name                TEXT NOT NULL,
    description         TEXT NOT NULL DEFAULT '',
    sections_json       JSONB NOT NULL DEFAULT '[]'::jsonb,
    system_prompt       TEXT NOT NULL,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    usage_count         INTEGER NOT NULL DEFAULT 0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Rapat & Notulen (meetings)
CREATE TABLE IF NOT EXISTS meetings (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    created_by          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title               TEXT NOT NULL,
    folder              TEXT NOT NULL DEFAULT 'Produk & Sprint',
    tag                 TEXT NOT NULL DEFAULT 'Product',
    audio_url           TEXT NOT NULL DEFAULT '',
    duration_sec        INTEGER NOT NULL DEFAULT 0,
    language            TEXT NOT NULL DEFAULT 'Auto',
    template_id         UUID REFERENCES templates(id) ON DELETE SET NULL,
    status              TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
    sync_badge          TEXT NOT NULL DEFAULT 'draft',
    summary_md          TEXT NOT NULL DEFAULT '',
    decisions_json      JSONB NOT NULL DEFAULT '[]'::jsonb,
    blockers_json       JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Segmen Transkrip & Speaker Diarization (transcript_segments)
CREATE TABLE IF NOT EXISTS transcript_segments (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meeting_id          UUID NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
    speaker_label       TEXT NOT NULL,
    speaker_name        TEXT NOT NULL,
    start_sec           INTEGER NOT NULL DEFAULT 0,
    end_sec             INTEGER NOT NULL DEFAULT 0,
    text                TEXT NOT NULL
);

-- 7. Komentar Diskusi Rapat (meeting_comments)
CREATE TABLE IF NOT EXISTS meeting_comments (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meeting_id          UUID NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
    author_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    timestamp_sec       INTEGER,
    text                TEXT NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Action Items / To-Do (todos)
CREATE TABLE IF NOT EXISTS todos (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    meeting_id          UUID REFERENCES meetings(id) ON DELETE SET NULL,
    title               TEXT NOT NULL,
    description         TEXT NOT NULL DEFAULT '',
    category_tag        TEXT NOT NULL DEFAULT 'Umum',
    assignee_id         UUID REFERENCES users(id) ON DELETE SET NULL,
    assignee_name       TEXT NOT NULL DEFAULT '',
    due_date            DATE,
    priority            TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    status              TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'review', 'done')),
    timestamp_sec       INTEGER NOT NULL DEFAULT 0,
    sync_status         TEXT NOT NULL DEFAULT 'manual',
    sync_target         TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Kalender & Auto-Join Bot (calendar_events)
CREATE TABLE IF NOT EXISTS calendar_events (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    title               TEXT NOT NULL,
    starts_at           TIMESTAMPTZ NOT NULL,
    ends_at             TIMESTAMPTZ NOT NULL,
    platform            TEXT NOT NULL DEFAULT 'Google Meet',
    calendar_source     TEXT NOT NULL DEFAULT 'Google Calendar',
    meeting_url         TEXT NOT NULL,
    template_name       TEXT NOT NULL DEFAULT 'General Meeting',
    auto_join           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Integrasi OAuth / Webhook Workspace (integrations)
CREATE TABLE IF NOT EXISTS integrations (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    provider            TEXT NOT NULL,
    category            TEXT NOT NULL DEFAULT 'Dokumentasi',
    encrypted_token     TEXT NOT NULL DEFAULT '',
    target_config_json  JSONB NOT NULL DEFAULT '{}'::jsonb,
    auto_sync           BOOLEAN NOT NULL DEFAULT FALSE,
    is_connected        BOOLEAN NOT NULL DEFAULT FALSE,
    last_sync_at        TIMESTAMPTZ
);

-- 11. Log Eksekusi Pipeline n8n (job_logs)
CREATE TABLE IF NOT EXISTS job_logs (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meeting_id          UUID REFERENCES meetings(id) ON DELETE CASCADE,
    workspace_id        UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    n8n_execution_id    TEXT NOT NULL DEFAULT '',
    stage               TEXT NOT NULL DEFAULT 'uploading',
    status              TEXT NOT NULL DEFAULT 'queued',
    error_message       TEXT,
    ai_cost_usd         NUMERIC(10, 4) NOT NULL DEFAULT 0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Buku Besar Keuangan Platform (financial_ledger)
CREATE TABLE IF NOT EXISTS financial_ledger (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_type          TEXT NOT NULL CHECK (entry_type IN ('income', 'expense', 'refund')),
    category            TEXT NOT NULL,
    workspace_id        UUID REFERENCES workspaces(id) ON DELETE SET NULL,
    payment_channel     TEXT NOT NULL,
    gross_amount_idr    BIGINT NOT NULL DEFAULT 0,
    tax_idr             BIGINT NOT NULL DEFAULT 0,
    net_amount_idr      BIGINT NOT NULL DEFAULT 0,
    status              TEXT NOT NULL DEFAULT 'verified',
    notes               TEXT NOT NULL DEFAULT '',
    recorded_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Objek Storage S3/R2 (storage_objects)
CREATE TABLE IF NOT EXISTS storage_objects (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    meeting_id          UUID REFERENCES meetings(id) ON DELETE SET NULL,
    object_key          TEXT NOT NULL UNIQUE,
    size_bytes          BIGINT NOT NULL DEFAULT 0,
    is_orphan           BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at          TIMESTAMPTZ
);

-- 14. Feature Flags (feature_flags)
CREATE TABLE IF NOT EXISTS feature_flags (
    id                           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flag_key                     TEXT NOT NULL UNIQUE,
    is_enabled                   BOOLEAN NOT NULL DEFAULT FALSE,
    rollout_scope                TEXT NOT NULL DEFAULT 'pro_team',
    whitelist_workspace_ids_json JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 15. Pengumuman In-App (announcements)
CREATE TABLE IF NOT EXISTS announcements (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title               TEXT NOT NULL,
    message             TEXT NOT NULL,
    alert_type          TEXT NOT NULL DEFAULT 'info',
    target_role         TEXT NOT NULL DEFAULT 'all',
    starts_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ends_at             TIMESTAMPTZ,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE
);

-- 16. Tiket Dukungan (support_tickets)
CREATE TABLE IF NOT EXISTS support_tickets (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id             UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    reporter_id              UUID REFERENCES users(id) ON DELETE SET NULL,
    category                 TEXT NOT NULL,
    meeting_id               UUID REFERENCES meetings(id) ON DELETE SET NULL,
    priority                 TEXT NOT NULL DEFAULT 'medium',
    status                   TEXT NOT NULL DEFAULT 'open',
    impersonation_expires_at TIMESTAMPTZ,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. Role Operator Superadmin (admin_roles)
CREATE TABLE IF NOT EXISTS admin_roles (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    admin_role          TEXT NOT NULL CHECK (admin_role IN ('root_owner', 'devops', 'finance', 'support')),
    permissions_json    JSONB NOT NULL DEFAULT '{}'::jsonb,
    two_factor_enabled  BOOLEAN NOT NULL DEFAULT TRUE
);

-- 18. API Keys Platform (api_keys)
CREATE TABLE IF NOT EXISTS api_keys (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                TEXT NOT NULL,
    key_prefix          TEXT NOT NULL,
    key_hash            TEXT NOT NULL,
    rate_limit_rpm      INTEGER NOT NULL DEFAULT 60,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    last_used_at        TIMESTAMPTZ
);

-- 19. Log Audit Keamanan (audit_logs)
CREATE TABLE IF NOT EXISTS audit_logs (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id            UUID REFERENCES users(id) ON DELETE SET NULL,
    action              TEXT NOT NULL,
    target_type         TEXT NOT NULL,
    target_id           TEXT NOT NULL,
    reason              TEXT NOT NULL DEFAULT '',
    metadata_json       JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes untuk performa query multi-tenant
CREATE INDEX IF NOT EXISTS idx_meetings_workspace ON meetings(workspace_id);
CREATE INDEX IF NOT EXISTS idx_todos_workspace_status ON todos(workspace_id, status);
CREATE INDEX IF NOT EXISTS idx_job_logs_workspace ON job_logs(workspace_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

-- ============================================================================
-- Seed Data Awal (Idempotent)
-- ============================================================================
INSERT INTO plans (id, name, price_idr, monthly_minutes, max_file_minutes, retention_days, allow_integrations)
VALUES
    ('free', 'Starter Free', 0, 120, 30, 7, FALSE),
    ('pro', 'Pro Workspace', 249000, 600, 120, 90, TRUE),
    ('team', 'Team Scale', 699000, 2500, 240, 365, TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO workspaces (id, name, plan_id, quota_minutes_limit, quota_minutes_used, status)
VALUES
    ('11111111-1111-1111-1111-111111111111', 'Arkana Studio', 'pro', 600, 260, 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO users (id, workspace_id, name, email, password_hash, role, job_title, timezone)
VALUES
    ('22222222-2222-2222-2222-222222222221', '11111111-1111-1111-1111-111111111111', 'Nadia Kusuma', 'nadia@arkana.id', '$2a$12$demo_hash_owner', 'admin', 'Product Lead', 'Asia/Jakarta'),
    ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Rizky Pratama', 'rizky@arkana.id', '$2a$12$demo_hash_member', 'member', 'Backend Golang Engineer', 'Asia/Jakarta')
ON CONFLICT (email) DO NOTHING;
