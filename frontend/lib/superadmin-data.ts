import type {
  AiCostRow,
  AuditLogEntry,
  BlockedIpItem,
  BroadcastAnnouncement,
  CouponItem,
  CronJobConfig,
  ExpenseAllocationMetric,
  FeatureFlagItem,
  FinanceCashflowPoint,
  FinancePeriodKey,
  FinancialLedgerEntry,
  InternalAdminUser,
  MarginDriverMetric,
  MasterPromptItem,
  OAuthProviderConfig,
  PartnerApiKeyItem,
  PaymentChannelMetric,
  PendingQuotaRequest,
  PipelineJobItem,
  PlanConfigItem,
  ReminderDeliveryLog,
  RevenueContributorPoint,
  ScheduledCronEvent,
  ServiceHealthItem,
  StorageWorkspaceItem,
  SuperadminNavGroup,
  SupportTicketItem,
  TenantTokenErrorItem,
  TenantWorkspace,
  TopWorkspacePoint,
  TransactionLogItem,
} from "@/types/superadmin";

export const SUPERADMIN_NAV_GROUPS: readonly SuperadminNavGroup[] = [
  {
    id: "main",
    title: "MENU UTAMA",
    items: [
      {
        key: "dashboard",
        href: "/superadmin",
        label: "Dasbor Admin",
        iconName: "layoutDashboard",
      },
      {
        key: "workspaces",
        href: "/superadmin/workspaces",
        label: "Workspace & Pengguna",
        iconName: "building2",
      },
      {
        key: "plans",
        href: "/superadmin/plans",
        label: "Paket & Langganan",
        iconName: "creditCard",
      },
      {
        key: "finance",
        href: "/superadmin/finance",
        label: "Rekap Keuangan",
        iconName: "wallet",
      },
      {
        key: "pipeline",
        href: "/superadmin/pipeline",
        label: "Monitor Pipeline & n8n",
        badge: "2 Gagal",
        iconName: "workflow",
      },
    ],
  },
  {
    id: "ai",
    title: "AI & OTOMASI",
    items: [
      {
        key: "ai-cost",
        href: "/superadmin/ai-cost",
        label: "Biaya AI & Pemakaian",
        iconName: "coins",
      },
      {
        key: "prompts",
        href: "/superadmin/prompts",
        label: "Template & Prompt AI",
        iconName: "fileCode2",
      },
      {
        key: "scheduler",
        href: "/superadmin/scheduler",
        label: "Penjadwal Cron",
        iconName: "clock",
      },
      {
        key: "integrations",
        href: "/superadmin/integrations",
        label: "Integrasi & OAuth",
        iconName: "plugZap",
      },
    ],
  },
  {
    id: "infra",
    title: "INFRASTRUKTUR & RILIS",
    items: [
      {
        key: "storage",
        href: "/superadmin/storage",
        label: "Penyimpanan & Retensi",
        iconName: "hardDrive",
      },
      {
        key: "releases",
        href: "/superadmin/releases",
        label: "Feature Flags & Rilis",
        iconName: "megaphone",
      },
      {
        key: "system-config",
        href: "/superadmin/system-config",
        label: "Konfigurasi Sistem",
        iconName: "settings",
      },
    ],
  },
  {
    id: "security",
    title: "KEAMANAN & DUKUNGAN",
    items: [
      {
        key: "support",
        href: "/superadmin/support",
        label: "Dukungan & Impersonasi",
        badge: "3",
        iconName: "lifeBuoy",
      },
      {
        key: "security",
        href: "/superadmin/security",
        label: "Anti-Abuse & API Key",
        iconName: "shieldAlert",
      },
      {
        key: "team",
        href: "/superadmin/team",
        label: "Tim Admin & RBAC",
        iconName: "userCog",
      },
      {
        key: "audit-logs",
        href: "/superadmin/audit-logs",
        label: "Log Audit",
        iconName: "scrollText",
      },
    ],
  },
] as const;

export const INITIAL_WORKSPACES: readonly TenantWorkspace[] = [
  {
    id: "ws-1",
    name: "NusaCloud Engineering",
    ownerName: "Arif Rahman",
    ownerEmail: "arif@nusacloud.id",
    initials: "NC",
    avatarBg: "bg-[#F26522]",
    plan: "Team",
    usedMinutes: 1420,
    limitMinutes: 2000,
    status: "Aktif",
  },
  {
    id: "ws-2",
    name: "KarsaPay Ops",
    ownerName: "Rani Kusuma",
    ownerEmail: "rani@karsapay.com",
    initials: "KP",
    avatarBg: "bg-[#1B4965]",
    plan: "Pro",
    usedMinutes: 485,
    limitMinutes: 600,
    status: "Aktif",
  },
  {
    id: "ws-3",
    name: "Arkana Studio",
    ownerName: "Dinda Maharani",
    ownerEmail: "dinda@arkanastudio.co",
    initials: "AS",
    avatarBg: "bg-purple-600",
    plan: "Pro",
    usedMinutes: 590,
    limitMinutes: 600,
    status: "Aktif",
    lastJobError: "Token OAuth Notion kedaluwarsa (WF-2)",
  },
  {
    id: "ws-4",
    name: "Gradia Commerce",
    ownerName: "Kevin Firmansyah",
    ownerEmail: "kevin@gradia.id",
    initials: "GC",
    avatarBg: "bg-emerald-600",
    plan: "Team",
    usedMinutes: 910,
    limitMinutes: 2000,
    status: "Aktif",
  },
  {
    id: "ws-5",
    name: "Sandbox Demo Lab",
    ownerName: "Akun Uji",
    ownerEmail: "abuse-test@temp-mail.io",
    initials: "SD",
    avatarBg: "bg-rose-600",
    plan: "Free",
    usedMinutes: 60,
    limitMinutes: 60,
    status: "Ditangguhkan",
    lastJobError: "Batas rate upload audio terlampaui",
  },
] as const;

export const INITIAL_PIPELINE_JOBS: readonly PipelineJobItem[] = [
  {
    id: "JOB-9482",
    workspaceName: "Arkana Studio",
    meetingTitle: "Kickoff Klien PT Maju",
    audioDuration: "42m 15d",
    stage: "Distributing",
    status: "Gagal",
    errorMessage: "401 Unauthorized: Token OAuth Notion perlu diperbarui",
    timestamp: "10:15 WIB",
  },
  {
    id: "JOB-9481",
    workspaceName: "KarsaPay Ops",
    meetingTitle: "Rapat Risiko & Kepatuhan Mingguan",
    audioDuration: "54m 02d",
    stage: "Transcribing",
    status: "Gagal",
    errorMessage: "Deepgram API timeout setelah 30000ms",
    timestamp: "10:25 WIB",
  },
  {
    id: "JOB-9480",
    workspaceName: "NusaCloud Engineering",
    meetingTitle: "Tinjauan Arsitektur Golang MVC",
    audioDuration: "38m 40d",
    stage: "Summarizing",
    status: "Gagal",
    errorMessage: "Batas retry skema JSON LLM tercapai",
    timestamp: "10:00 WIB",
  },
  {
    id: "JOB-9479",
    workspaceName: "Gradia Commerce",
    meetingTitle: "Retrospektif Sprint Q4",
    audioDuration: "29m 18d",
    stage: "Distributing",
    status: "Gagal",
    errorMessage: "Channel Slack tujuan telah diarsipkan",
    timestamp: "09:40 WIB",
  },
  {
    id: "JOB-9478",
    workspaceName: "LingkarAI Labs",
    meetingTitle: "Sinkronisasi Evaluasi Model",
    audioDuration: "47m 50d",
    stage: "Distributing",
    status: "Berhasil",
    timestamp: "09:35 WIB",
  },
  {
    id: "JOB-9477",
    workspaceName: "Velocita Tech",
    meetingTitle: "Standup Harian Operasional",
    audioDuration: "18m 10d",
    stage: "Summarizing",
    status: "Diproses",
    timestamp: "09:20 WIB",
  },
] as const;

export const INITIAL_PLANS: readonly PlanConfigItem[] = [
  {
    id: "plan-free",
    name: "Free",
    priceIdr: 0,
    monthlyMinutes: 60,
    maxFileMinutes: 15,
    retentionDays: 7,
    integrationsAllowed: false,
    activeTenants: 1054,
  },
  {
    id: "plan-pro",
    name: "Pro",
    priceIdr: 199000,
    monthlyMinutes: 600,
    maxFileMinutes: 120,
    retentionDays: 90,
    integrationsAllowed: true,
    activeTenants: 568,
  },
  {
    id: "plan-team",
    name: "Team",
    priceIdr: 599000,
    monthlyMinutes: 2000,
    maxFileMinutes: 180,
    retentionDays: 365,
    integrationsAllowed: true,
    activeTenants: 80,
  },
] as const;

export const INITIAL_COUPONS: readonly CouponItem[] = [
  {
    id: "cp-1",
    code: "MINUTLY50",
    discountPercent: 50,
    maxUses: 200,
    usedCount: 142,
    status: "Aktif",
  },
  {
    id: "cp-2",
    code: "LAUNCHPRO",
    discountPercent: 30,
    maxUses: 500,
    usedCount: 389,
    status: "Aktif",
  },
  {
    id: "cp-3",
    code: "BETA2026",
    discountPercent: 100,
    maxUses: 50,
    usedCount: 50,
    status: "Kedaluwarsa",
  },
] as const;

export const TRANSACTION_LOGS: readonly TransactionLogItem[] = [
  {
    id: "INV-2026-881",
    workspace: "NusaCloud Engineering",
    plan: "Team",
    amount: "Rp 599.000",
    status: "Lunas",
    date: "09 Des 2026",
  },
  {
    id: "INV-2026-880",
    workspace: "KarsaPay Ops",
    plan: "Pro",
    amount: "Rp 199.000",
    status: "Lunas",
    date: "09 Des 2026",
  },
  {
    id: "INV-2026-879",
    workspace: "Arkana Studio",
    plan: "Pro",
    amount: "Rp 199.000",
    status: "Menunggu",
    date: "08 Des 2026",
  },
  {
    id: "INV-2026-878",
    workspace: "Velocita Tech",
    plan: "Team",
    amount: "Rp 599.000",
    status: "Lunas",
    date: "08 Des 2026",
  },
  {
    id: "INV-2026-877",
    workspace: "LingkarAI Labs",
    plan: "Pro",
    amount: "Rp 199.000",
    status: "Gagal",
    date: "07 Des 2026",
  },
] as const;

export const AI_COST_ROWS: readonly AiCostRow[] = [
  {
    id: "cost-1",
    workspace: "NusaCloud Engineering",
    plan: "Team",
    sttMinutes: 1420,
    llmTokensK: 890,
    apiCostUsd: 8.42,
    revenueUsd: 38.5,
  },
  {
    id: "cost-2",
    workspace: "KarsaPay Ops",
    plan: "Pro",
    sttMinutes: 485,
    llmTokensK: 310,
    apiCostUsd: 2.95,
    revenueUsd: 12.9,
  },
  {
    id: "cost-3",
    workspace: "Arkana Studio",
    plan: "Pro",
    sttMinutes: 590,
    llmTokensK: 420,
    apiCostUsd: 3.71,
    revenueUsd: 12.9,
  },
  {
    id: "cost-4",
    workspace: "Gradia Commerce",
    plan: "Team",
    sttMinutes: 910,
    llmTokensK: 560,
    apiCostUsd: 5.18,
    revenueUsd: 38.5,
  },
  {
    id: "cost-5",
    workspace: "Sandbox Demo Lab",
    plan: "Free",
    sttMinutes: 60,
    llmTokensK: 48,
    apiCostUsd: 0.39,
    revenueUsd: 0,
  },
] as const;

export const INITIAL_PROMPTS: readonly MasterPromptItem[] = [
  {
    id: "prm-1",
    name: "Notulen Inti & Action Items (ID/EN)",
    targetPlan: "Pro",
    model: "gemini-2.5-flash",
    usageCount: 3420,
    promptPreview:
      "Ekstrak Ringkasan Eksekutif, Keputusan Rapat, dan Action Items[] berformat JSON ketat lengkap dengan PIC, konversi due_date kalender nyata, prioritas, serta timestamp_sec...",
    isActive: true,
  },
  {
    id: "prm-2",
    name: "Ringkasan Cepat Paket Gratis",
    targetPlan: "Free",
    model: "gpt-4o-mini",
    usageCount: 5180,
    promptPreview:
      "Buat ringkasan maksimal 5 poin utama dan daftar Action Items ringkas untuk rapat berdurasi hingga 15 menit...",
    isActive: true,
  },
  {
    id: "prm-3",
    name: "Ekstraksi Mendalam & Deteksi Risiko Tim",
    targetPlan: "Team",
    model: "claude-sonnet-4",
    usageCount: 1640,
    promptPreview:
      "Analisis seluruh komitmen lintas divisi, deteksi hambatan, tandai risiko jadwal, dan siapkan payload sinkronisasi Notion/Linear...",
    isActive: true,
  },
] as const;

export const SERVICE_HEALTH: readonly ServiceHealthItem[] = [
  {
    id: "sh-1",
    service: "Mesin Workflow n8n (WF-1..WF-4)",
    endpoint: "http://localhost:5678/webhook",
    latencyMs: 38,
    status: "Sehat",
  },
  {
    id: "sh-2",
    service: "Deepgram Nova STT + Diarization",
    endpoint: "api.deepgram.com/v1/listen",
    latencyMs: 142,
    status: "Sehat",
  },
  {
    id: "sh-3",
    service: "Object Storage (Cloudflare R2 / S3)",
    endpoint: "r2.minutly-storage.internal",
    latencyMs: 64,
    status: "Sehat",
  },
  {
    id: "sh-4",
    service: "Pool Utama PostgreSQL",
    endpoint: "postgres://db:5432/minutly",
    latencyMs: 11,
    status: "Sehat",
  },
] as const;

export const AUDIT_LOGS: readonly AuditLogEntry[] = [
  {
    id: "aud-1",
    actor: "superadmin@minutly.id",
    action: "RETRY_PIPELINE_JOB",
    target: "JOB-9481 (KarsaPay Ops)",
    reason: "Pemulihan timeout API STT",
    severity: "Peringatan",
    createdAt: "10 Des 2026 · 00:45",
  },
  {
    id: "aud-2",
    actor: "superadmin@minutly.id",
    action: "TAMBAH_KUOTA_MANUAL (+120 mnt)",
    target: "Arkana Studio",
    reason: "Kompensasi keterlambatan sinkronisasi Notion",
    severity: "Info",
    createdAt: "09 Des 2026 · 22:18",
  },
  {
    id: "aud-3",
    actor: "superadmin@minutly.id",
    action: "TANGGUHKAN_WORKSPACE",
    target: "Sandbox Demo Lab",
    reason: "Penyalahgunaan upload berulang dari email sementara",
    severity: "Kritis",
    createdAt: "09 Des 2026 · 19:05",
  },
  {
    id: "aud-4",
    actor: "system-n8n-wf4",
    action: "WEBHOOK_TIMEOUT_TERTANGKAP",
    target: "JOB-9482 (Sinkronisasi Notion)",
    reason: "Error otomatis dicatat oleh WF-4",
    severity: "Peringatan",
    createdAt: "09 Des 2026 · 17:40",
  },
  {
    id: "aud-5",
    actor: "superadmin@minutly.id",
    action: "PERBARUI_MASTER_PROMPT",
    target: "Notulen Inti & Action Items (Pro)",
    reason: "Peningkatan akurasi konversi tanggal bahasa Indonesia",
    severity: "Info",
    createdAt: "09 Des 2026 · 14:12",
  },
] as const;

export const INITIAL_QUOTA_REQUESTS: readonly PendingQuotaRequest[] = [
  {
    id: "req-1",
    workspace: "KarsaPay Ops",
    owner: "Rani Kusuma",
    requestText: "10 Des · +200 Menit",
    reason: "Kompensasi timeout STT rapat direksi",
    initials: "RK",
    avatarBg: "bg-[#F26522]",
  },
  {
    id: "req-2",
    workspace: "Arkana Studio",
    owner: "Dinda Maharani",
    requestText: "Pro → Team · 12 Kursi",
    reason: "Penambahan anggota divisi klien",
    initials: "DM",
    avatarBg: "bg-[#1B4965]",
  },
  {
    id: "req-3",
    workspace: "Velocita Tech",
    owner: "Arif Rahman",
    requestText: "Maks Upload 250MB",
    reason: "Rekaman Townhall Q4 2.5 jam",
    initials: "AR",
    avatarBg: "bg-purple-600",
  },
] as const;

export const WEEKLY_ATTENDANCE_CHART_DATA = [
  { day: "Sen", completed: 420, queued: 190, failed: 110 },
  { day: "Sel", completed: 190, queued: 90, failed: 40 },
  { day: "Rab", completed: 140, queued: 60, failed: 60 },
  { day: "Kam", completed: 430, queued: 210, failed: 95 },
  { day: "Jum", completed: 195, queued: 110, failed: 105 },
  { day: "Sab", completed: 410, queued: 205, failed: 90 },
  { day: "Min", completed: 420, queued: 195, failed: 100 },
] as const;

export const PROVIDER_COST_CHART_DATA = [
  { name: "Deepgram", percent: 45 },
  { name: "Gemini", percent: 25 },
  { name: "OpenAI", percent: 20 },
  { name: "R2 Store", percent: 10 },
] as const;

export const STAGE_RADIAL_DATA = [
  { name: "Distribusi", value: 38, fill: "#1B4965" },
  { name: "Ringkasan", value: 68, fill: "#F59E0B" },
  { name: "Transkripsi", value: 88, fill: "#F26522" },
] as const;

export const COST_SPARKLINE_ORANGE = [
  { p: "1", v: 35 },
  { p: "2", v: 65 },
  { p: "3", v: 48 },
  { p: "4", v: 85 },
  { p: "5", v: 70 },
  { p: "6", v: 92 },
  { p: "7", v: 58 },
] as const;

export const REVENUE_SPARKLINE_TEAL = [
  { p: "1", v: 40 },
  { p: "2", v: 28 },
  { p: "3", v: 62 },
  { p: "4", v: 48 },
  { p: "5", v: 78 },
  { p: "6", v: 94 },
] as const;

export const TOP_WORKSPACES_RANKING: readonly TopWorkspacePoint[] = [
  { name: "NusaCloud", initials: "NC", score: 96, minutes: 1420, color: "#F26522" },
  { name: "KarsaPay", initials: "KP", score: 88, minutes: 980, color: "#1B4965" },
  { name: "Gradia", initials: "GC", score: 82, minutes: 910, color: "#F59E0B" },
  { name: "Arkana", initials: "AS", score: 74, minutes: 590, color: "#8B5CF6" },
  { name: "Velocita", initials: "VT", score: 68, minutes: 540, color: "#10B981" },
  { name: "LingkarAI", initials: "LA", score: 56, minutes: 420, color: "#EC4899" },
  { name: "ZenithOps", initials: "ZO", score: 45, minutes: 310, color: "#0EA5E9" },
  { name: "Mercusuar", initials: "MC", score: 78, minutes: 640, color: "#14B8A6" },
  { name: "SvaraTech", initials: "ST", score: 62, minutes: 480, color: "#6366F1" },
  { name: "OrbitWorks", initials: "OW", score: 72, minutes: 520, color: "#F97316" },
] as const;

export const SCHEDULED_CRON_EVENTS: readonly ScheduledCronEvent[] = [
  {
    id: "cron-1",
    title: "Pengingat To-Do Harian (WF-3)",
    scheduleTime: "08:00 - 08:15 WIB",
    extraCount: "+9",
    workflowCode: "WF-3",
  },
  {
    id: "cron-2",
    title: "Audit Error & Sinkronisasi n8n (WF-4)",
    scheduleTime: "15:00 - 15:30 WIB",
    extraCount: "+4",
    workflowCode: "WF-4",
  },
] as const;

export const MRR_MONTHLY_SERIES = [
  { month: "Jul", mrr: 68, cost: 14 },
  { month: "Agu", mrr: 84, cost: 17 },
  { month: "Sep", mrr: 102, cost: 21 },
  { month: "Okt", mrr: 121, cost: 25 },
  { month: "Nov", mrr: 142, cost: 28 },
  { month: "Des", mrr: 161, cost: 31 },
] as const;

export const PIPELINE_DAILY_SERIES = [
  { hour: "06:00", success: 42, failed: 1 },
  { hour: "09:00", success: 128, failed: 2 },
  { hour: "12:00", success: 96, failed: 1 },
  { hour: "15:00", success: 154, failed: 3 },
  { hour: "18:00", success: 112, failed: 1 },
  { hour: "21:00", success: 68, failed: 0 },
] as const;

export const AUDIT_SEVERITY_SERIES = [
  { day: "Sen", info: 18, warning: 4, critical: 0 },
  { day: "Sel", info: 22, warning: 2, critical: 1 },
  { day: "Rab", info: 15, warning: 5, critical: 0 },
  { day: "Kam", info: 29, warning: 3, critical: 1 },
  { day: "Jum", info: 24, warning: 2, critical: 0 },
  { day: "Sab", info: 11, warning: 1, critical: 0 },
  { day: "Min", info: 9, warning: 2, critical: 1 },
] as const;

// Data untuk 7 Modul Superadmin Baru
export const INITIAL_STORAGE_WORKSPACES: readonly StorageWorkspaceItem[] = [
  {
    id: "st-1",
    workspace: "NusaCloud Engineering",
    plan: "Team",
    filesCount: 148,
    usedGb: 42.6,
    limitGb: 100,
    orphanFiles: 2,
    oldestFileDate: "12 Jan 2026",
  },
  {
    id: "st-2",
    workspace: "KarsaPay Ops",
    plan: "Pro",
    filesCount: 84,
    usedGb: 18.4,
    limitGb: 50,
    orphanFiles: 5,
    oldestFileDate: "19 Sep 2026",
  },
  {
    id: "st-3",
    workspace: "Arkana Studio",
    plan: "Pro",
    filesCount: 96,
    usedGb: 24.1,
    limitGb: 50,
    orphanFiles: 3,
    oldestFileDate: "04 Okt 2026",
  },
  {
    id: "st-4",
    workspace: "Sandbox Demo Lab",
    plan: "Free",
    filesCount: 14,
    usedGb: 2.8,
    limitGb: 5,
    orphanFiles: 9,
    oldestFileDate: "01 Des 2026",
  },
] as const;

export const INITIAL_OAUTH_PROVIDERS: readonly OAuthProviderConfig[] = [
  {
    id: "oa-notion",
    provider: "Notion",
    clientIdPreview: "ntn_live_••••98a1",
    connectedWorkspaces: 412,
    expiredTokens: 4,
    enabled: true,
  },
  {
    id: "oa-gdocs",
    provider: "Google Docs & Drive",
    clientIdPreview: "784129-••••.apps.googleusercontent.com",
    connectedWorkspaces: 589,
    expiredTokens: 2,
    enabled: true,
  },
  {
    id: "oa-slack",
    provider: "Slack",
    clientIdPreview: "xapp-1-••••41c0",
    connectedWorkspaces: 340,
    expiredTokens: 1,
    enabled: true,
  },
  {
    id: "oa-trello",
    provider: "Trello & Linear",
    clientIdPreview: "tr_key_••••77e2",
    connectedWorkspaces: 215,
    expiredTokens: 3,
    enabled: true,
  },
  {
    id: "oa-wa",
    provider: "WhatsApp Business Gateway",
    clientIdPreview: "wa_bus_••••21f9",
    connectedWorkspaces: 178,
    expiredTokens: 0,
    enabled: true,
  },
] as const;

export const INITIAL_TOKEN_ERRORS: readonly TenantTokenErrorItem[] = [
  {
    id: "err-1",
    workspace: "Arkana Studio",
    ownerEmail: "dinda@arkanastudio.co",
    provider: "Notion",
    errorReason: "OAuth refresh token dicabut oleh pemilik workspace",
    failedAt: "10 Des 2026 · 00:41",
    notified: false,
  },
  {
    id: "err-2",
    workspace: "Velocita Tech",
    ownerEmail: "arif@velocita.id",
    provider: "Linear",
    errorReason: "Access token kedaluwarsa (HTTP 401)",
    failedAt: "09 Des 2026 · 21:14",
    notified: true,
  },
] as const;

export const INITIAL_CRON_JOBS: readonly CronJobConfig[] = [
  {
    id: "cj-1",
    code: "WF-3",
    name: "Pengingat To-Do Harian (Jam 08:00)",
    scheduleLabel: "Setiap hari 08:00 (WIB / WITA / WIT / UTC)",
    timezoneBreakdown: "WIB: 312 · WITA: 64 · WIT: 18 · UTC: 45",
    sentToday: 439,
    failedToday: 3,
    isPaused: false,
  },
  {
    id: "cj-2",
    code: "SYS-RET",
    name: "Pembersihan Audio Retensi & File Yatim R2",
    scheduleLabel: "Setiap hari 02:00 WIB",
    timezoneBreakdown: "Global R2 Bucket",
    sentToday: 48,
    failedToday: 0,
    isPaused: false,
  },
  {
    id: "cj-3",
    code: "SYS-RST",
    name: "Reset Kuota Menit Bulanan Workspace",
    scheduleLabel: "Tanggal 1 pukul 00:05 WIB",
    timezoneBreakdown: "Seluruh Tenant Aktif",
    sentToday: 1702,
    failedToday: 0,
    isPaused: false,
  },
] as const;

export const REMINDER_DELIVERY_LOGS: readonly ReminderDeliveryLog[] = [
  {
    id: "rem-1",
    workspace: "NusaCloud Engineering",
    picEmail: "budi@nusacloud.id",
    channel: "Slack",
    timezone: "WIB",
    status: "Terkirim",
    sentAt: "10 Des · 08:00 WIB",
  },
  {
    id: "rem-2",
    workspace: "KarsaPay Ops",
    picEmail: "rani@karsapay.com",
    channel: "WhatsApp",
    timezone: "WIB",
    status: "Terkirim",
    sentAt: "10 Des · 08:00 WIB",
  },
  {
    id: "rem-3",
    workspace: "Arkana Studio",
    picEmail: "dimas@arkanastudio.co",
    channel: "Email",
    timezone: "WITA",
    status: "Gagal",
    sentAt: "10 Des · 08:00 WITA",
  },
] as const;

export const INITIAL_FEATURE_FLAGS: readonly FeatureFlagItem[] = [
  {
    id: "ff-1",
    key: "browser_recording",
    label: "Rekam Langsung di Browser (Tab & Mic)",
    description: "Mengizinkan user merekam Google Meet / Zoom langsung tanpa bot.",
    rolloutScope: "Hanya Pro & Team",
    enabled: true,
  },
  {
    id: "ff-2",
    key: "whatsapp_reminder",
    label: "Pengingat To-Do via WhatsApp",
    description: "Mengirim notifikasi Action Items H-1 lewat WhatsApp Gateway n8n.",
    rolloutScope: "Hanya Pro & Team",
    enabled: true,
  },
  {
    id: "ff-3",
    key: "rag_chat_meeting",
    label: "Tanya AI Isi Rapat (RAG Phase 3)",
    description: "Fitur eksperimental untuk bertanya lintas riwayat transkrip rapat.",
    rolloutScope: "Whitelist Beta",
    enabled: false,
  },
  {
    id: "ff-4",
    key: "export_docx",
    label: "Ekspor Notulen ke Microsoft Word (.docx)",
    description: "Tambahan opsi ekspor selain Markdown dan PDF di Detail Meeting.",
    rolloutScope: "Semua Pengguna",
    enabled: true,
  },
] as const;

export const INITIAL_ANNOUNCEMENTS: readonly BroadcastAnnouncement[] = [
  {
    id: "ann-1",
    title: "Peningkatan Akurasi Bahasa Campur (ID/EN)",
    message:
      "Pipeline transkripsi Minutly kini memakai model diarization terbaru untuk percakapan bilingual.",
    alertType: "Info",
    targetRole: "Semua Pengguna",
    active: true,
  },
] as const;

export const INITIAL_SUPPORT_TICKETS: readonly SupportTicketItem[] = [
  {
    id: "TKT-409",
    workspace: "Arkana Studio",
    reporter: "dinda@arkanastudio.co",
    category: "Sinkronisasi OAuth",
    jobId: "JOB-9482",
    technicalTrace:
      "WF-2 POST /v1/pages -> 401 Unauthorized (token OAuth Notion expired). Metadata audio: 42m15s, bahasa ID/EN.",
    priority: "Tinggi",
    status: "Terbuka",
  },
  {
    id: "TKT-408",
    workspace: "KarsaPay Ops",
    reporter: "rani@karsapay.com",
    category: "Transkripsi Error",
    jobId: "JOB-9481",
    technicalTrace:
      "WF-1 STT Timeout setelah 30000ms pada file audio 142MB (.m4a). Kuota menit dikembalikan otomatis.",
    priority: "Sedang",
    status: "Ditangani",
  },
  {
    id: "TKT-407",
    workspace: "Gradia Commerce",
    reporter: "kevin@gradia.id",
    category: "Billing & Kuota",
    jobId: "INV-2026-880",
    technicalTrace:
      "Permintaan aktivasi invoice manual paket Team 15 kursi via transfer bank.",
    priority: "Rendah",
    status: "Terbuka",
  },
] as const;

export const INITIAL_BLOCKED_IPS: readonly BlockedIpItem[] = [
  {
    id: "ip-1",
    ipAddress: "103.84.212.19",
    reason: "12 pendaftaran paket Free berulang dengan domain temp-mail.io",
    attempts: 12,
    blockedAt: "09 Des 2026 · 19:02",
  },
  {
    id: "ip-2",
    ipAddress: "185.220.101.44",
    reason: "Percobaan brute-force signature X-Minutly-Secret webhook",
    attempts: 48,
    blockedAt: "08 Des 2026 · 23:14",
  },
] as const;

export const INITIAL_API_KEYS: readonly PartnerApiKeyItem[] = [
  {
    id: "key-1",
    name: "NusaCloud Internal Webhook Key",
    prefix: "mnt_live_98fa••••",
    rateLimitRpm: 120,
    lastUsed: "2 menit lalu",
    active: true,
  },
  {
    id: "key-2",
    name: "n8n Worker Callback Gateway",
    prefix: "mnt_sys_44bc••••",
    rateLimitRpm: 600,
    lastUsed: "Baru saja",
    active: true,
  },
] as const;

export const INITIAL_ADMIN_TEAM: readonly InternalAdminUser[] = [
  {
    id: "adm-1",
    name: "Faiiz Rahman",
    email: "owner@minutly.id",
    role: "Root Owner",
    twoFactorEnabled: true,
    lastLoginIp: "182.1.44.92",
    status: "Aktif",
  },
  {
    id: "adm-2",
    name: "Bagas Prasetyo",
    email: "devops@minutly.id",
    role: "Pipeline DevOps",
    twoFactorEnabled: true,
    lastLoginIp: "114.79.22.10",
    status: "Aktif",
  },
  {
    id: "adm-3",
    name: "Sinta Permata",
    email: "finance@minutly.id",
    role: "Keuangan & Billing",
    twoFactorEnabled: true,
    lastLoginIp: "36.88.14.5",
    status: "Aktif",
  },
  {
    id: "adm-4",
    name: "Raka Mahendra",
    email: "support@minutly.id",
    role: "Dukungan Pelanggan",
    twoFactorEnabled: false,
    lastLoginIp: "118.96.33.17",
    status: "Aktif",
  },
] as const;

export const FINANCE_CASHFLOW_BY_PERIOD: Record<
  FinancePeriodKey,
  readonly FinanceCashflowPoint[]
> = {
  Mingguan: [
    { label: "Sen", pendapatanJuta: 24.5, pengeluaranJuta: 5.1, labaBersihJuta: 19.4, pajakJuta: 2.7 },
    { label: "Sel", pendapatanJuta: 28.2, pengeluaranJuta: 5.4, labaBersihJuta: 22.8, pajakJuta: 3.1 },
    { label: "Rab", pendapatanJuta: 22.8, pengeluaranJuta: 4.9, labaBersihJuta: 17.9, pajakJuta: 2.5 },
    { label: "Kam", pendapatanJuta: 34.6, pengeluaranJuta: 6.2, labaBersihJuta: 28.4, pajakJuta: 3.8 },
    { label: "Jum", pendapatanJuta: 31.4, pengeluaranJuta: 5.8, labaBersihJuta: 25.6, pajakJuta: 3.5 },
    { label: "Sab", pendapatanJuta: 27.9, pengeluaranJuta: 5.2, labaBersihJuta: 22.7, pajakJuta: 3.1 },
    { label: "Min", pendapatanJuta: 25.4, pengeluaranJuta: 4.8, labaBersihJuta: 20.6, pajakJuta: 2.8 },
  ],
  Bulanan: [
    { label: "Jul", pendapatanJuta: 84.0, pengeluaranJuta: 18.2, labaBersihJuta: 65.8, pajakJuta: 9.2 },
    { label: "Agu", pendapatanJuta: 102.5, pengeluaranJuta: 21.4, labaBersihJuta: 81.1, pajakJuta: 11.3 },
    { label: "Sep", pendapatanJuta: 124.8, pengeluaranJuta: 25.9, labaBersihJuta: 98.9, pajakJuta: 13.7 },
    { label: "Okt", pendapatanJuta: 146.2, pengeluaranJuta: 29.8, labaBersihJuta: 116.4, pajakJuta: 16.1 },
    { label: "Nov", pendapatanJuta: 168.5, pengeluaranJuta: 34.1, labaBersihJuta: 134.4, pajakJuta: 18.5 },
    { label: "Des", pendapatanJuta: 194.8, pengeluaranJuta: 39.4, labaBersihJuta: 155.4, pajakJuta: 21.4 },
  ],
  Kuartalan: [
    { label: "Q1 2026", pendapatanJuta: 245.0, pengeluaranJuta: 58.0, labaBersihJuta: 187.0, pajakJuta: 27.0 },
    { label: "Q2 2026", pendapatanJuta: 318.0, pengeluaranJuta: 69.5, labaBersihJuta: 248.5, pajakJuta: 35.0 },
    { label: "Q3 2026", pendapatanJuta: 392.4, pengeluaranJuta: 81.2, labaBersihJuta: 311.2, pajakJuta: 43.2 },
    { label: "Q4 2026", pendapatanJuta: 509.5, pengeluaranJuta: 103.3, labaBersihJuta: 406.2, pajakJuta: 56.0 },
  ],
  Tahunan: [
    { label: "2024", pendapatanJuta: 620.0, pengeluaranJuta: 168.0, labaBersihJuta: 452.0, pajakJuta: 68.2 },
    { label: "2025", pendapatanJuta: 1085.0, pengeluaranJuta: 246.0, labaBersihJuta: 839.0, pajakJuta: 119.4 },
    { label: "2026", pendapatanJuta: 1464.9, pengeluaranJuta: 312.0, labaBersihJuta: 1152.9, pajakJuta: 161.1 },
  ],
};

export const REVENUE_CONTRIBUTORS: readonly RevenueContributorPoint[] = [
  {
    id: "rc-pro",
    name: "Langganan Paket Pro",
    category: "568 Workspace",
    amountJuta: 113.0,
    sharePercent: 58,
    color: "#F26522",
  },
  {
    id: "rc-team",
    name: "Langganan Paket Team",
    category: "80 Workspace",
    amountJuta: 47.9,
    sharePercent: 25,
    color: "#1B4965",
  },
  {
    id: "rc-addon",
    name: "Top-up Kuota Menit",
    category: "Add-on Transkripsi",
    amountJuta: 22.4,
    sharePercent: 11,
    color: "#F59E0B",
  },
  {
    id: "rc-ent",
    name: "Kustom Integrasi n8n",
    category: "Setup Enterprise",
    amountJuta: 11.5,
    sharePercent: 6,
    color: "#10B981",
  },
] as const;

export const PAYMENT_CHANNELS_METRICS: readonly PaymentChannelMetric[] = [
  { channel: "Virtual Account (Midtrans)", volumeJuta: 88.4, transactions: 294, feePercent: 0.8 },
  { channel: "QRIS Instan (Xendit)", volumeJuta: 54.2, transactions: 248, feePercent: 0.7 },
  { channel: "Kartu Kredit / Debit", volumeJuta: 36.8, transactions: 92, feePercent: 2.9 },
  { channel: "Transfer Bank Manual", volumeJuta: 15.4, transactions: 18, feePercent: 0.0 },
] as const;

export const EXPENSE_ALLOCATION_METRICS: readonly ExpenseAllocationMetric[] = [
  { category: "API STT (Deepgram)", amountJuta: 16.4, sharePercent: 42 },
  { category: "API LLM (Gemini & OpenAI)", amountJuta: 10.2, sharePercent: 26 },
  { category: "Server, DB & Worker n8n", amountJuta: 6.8, sharePercent: 17 },
  { category: "Object Storage (R2/S3)", amountJuta: 3.6, sharePercent: 9 },
  { category: "Biaya Payment Gateway", amountJuta: 2.4, sharePercent: 6 },
] as const;

export const MARGIN_DRIVERS: readonly MarginDriverMetric[] = [
  {
    id: "md-1",
    title: "Lonjakan Konversi ke Paket Team",
    impactLabel: "+Rp 21,4 jt",
    isPositive: true,
    detail: "18 workspace agensi & engineering beralih dari Pro ke Team untuk kuota 2.000 menit.",
    actionHref: "/superadmin/plans",
    actionLabel: "Kelola Paket",
  },
  {
    id: "md-2",
    title: "Optimasi Model LLM Paket Gratis",
    impactLabel: "-14% Biaya Token",
    isPositive: true,
    detail: "Pengalihan summarizer paket Free ke model ringan menurunkan beban token bulanan.",
    actionHref: "/superadmin/prompts",
    actionLabel: "Atur Model Prompt",
  },
  {
    id: "md-3",
    title: "Kompensasi & Refund Timeout STT",
    impactLabel: "-Rp 2,1 jt",
    isPositive: false,
    detail: "3 permintaan refund/kompensasi akibat kegagalan audio > 90 menit saat jam sibuk.",
    actionHref: "/superadmin/pipeline",
    actionLabel: "Audit Pipeline",
  },
] as const;

export const INITIAL_FINANCIAL_LEDGER: readonly FinancialLedgerEntry[] = [
  {
    id: "FIN-2026-109",
    entryType: "Pemasukan",
    workspaceOrVendor: "NusaCloud Engineering",
    category: "Langganan Paket Team",
    paymentChannel: "Virtual Account (Midtrans)",
    grossAmountIdr: 5990000,
    taxIdr: 593603,
    netAmountIdr: 5396397,
    status: "Selesai",
    recordedAt: "10 Des 2026 · 00:15",
    notes: "Pembayaran tahunan 10 kursi tim engineering",
  },
  {
    id: "FIN-2026-108",
    entryType: "Pemasukan",
    workspaceOrVendor: "KarsaPay Ops",
    category: "Langganan Paket Pro + Top-up",
    paymentChannel: "QRIS Instan (Xendit)",
    grossAmountIdr: 1299000,
    taxIdr: 128730,
    netAmountIdr: 1170270,
    status: "Selesai",
    recordedAt: "09 Des 2026 · 19:42",
    notes: "Perpanjangan bulanan + paket tambahan 400 menit",
  },
  {
    id: "FIN-2026-107",
    entryType: "Pengeluaran",
    workspaceOrVendor: "Deepgram & Gemini API Billing",
    category: "API STT & LLM Bulanan",
    paymentChannel: "Kartu Korporat",
    grossAmountIdr: 18450000,
    taxIdr: 0,
    netAmountIdr: 18450000,
    status: "Selesai",
    recordedAt: "09 Des 2026 · 14:10",
    notes: "Tagihan pemrosesan 42.800 menit audio & token ekstraksi",
  },
  {
    id: "FIN-2026-106",
    entryType: "Pemasukan",
    workspaceOrVendor: "Arkana Studio",
    category: "Upgrade Pro → Team",
    paymentChannel: "Transfer Bank Manual",
    grossAmountIdr: 599000,
    taxIdr: 59360,
    netAmountIdr: 539640,
    status: "Tertunda",
    recordedAt: "09 Des 2026 · 11:20",
    notes: "Menunggu verifikasi mutasi rekening bank",
  },
  {
    id: "FIN-2026-105",
    entryType: "Refund",
    workspaceOrVendor: "LingkarAI Labs",
    category: "Refund Transaksi Ganda",
    paymentChannel: "Kartu Kredit / Debit",
    grossAmountIdr: 199000,
    taxIdr: 19721,
    netAmountIdr: 179279,
    status: "Refund",
    recordedAt: "08 Des 2026 · 16:05",
    notes: "Pengembalian dana double-charge webhook payment",
  },
] as const;
