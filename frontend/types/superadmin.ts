export type SuperadminMenuKey =
  | "dashboard"
  | "workspaces"
  | "plans"
  | "finance"
  | "pipeline"
  | "ai-cost"
  | "prompts"
  | "scheduler"
  | "integrations"
  | "storage"
  | "releases"
  | "system-config"
  | "support"
  | "security"
  | "team"
  | "audit-logs";

export type SuperadminIconName =
  | "layoutDashboard"
  | "building2"
  | "creditCard"
  | "wallet"
  | "workflow"
  | "coins"
  | "fileCode2"
  | "clock"
  | "plugZap"
  | "hardDrive"
  | "megaphone"
  | "settings"
  | "lifeBuoy"
  | "shieldAlert"
  | "userCog"
  | "scrollText";

export interface SuperadminNavItem {
  readonly key: SuperadminMenuKey;
  readonly href: string;
  readonly label: string;
  readonly badge?: string;
  readonly iconName: SuperadminIconName;
}

export interface SuperadminNavGroup {
  readonly id: string;
  readonly title: string;
  readonly items: readonly SuperadminNavItem[];
}

export interface TenantWorkspace {
  readonly id: string;
  readonly name: string;
  readonly ownerName: string;
  readonly ownerEmail: string;
  readonly initials: string;
  readonly avatarBg: string;
  readonly plan: "Free" | "Pro" | "Team";
  readonly usedMinutes: number;
  readonly limitMinutes: number;
  readonly status: "Aktif" | "Ditangguhkan";
  readonly lastJobError?: string;
}

export interface PipelineJobItem {
  readonly id: string;
  readonly workspaceName: string;
  readonly meetingTitle: string;
  readonly audioDuration: string;
  readonly stage: "Uploading" | "Transcribing" | "Summarizing" | "Distributing";
  readonly status: "Berhasil" | "Diproses" | "Gagal";
  readonly errorMessage?: string;
  readonly timestamp: string;
}

export interface PlanConfigItem {
  readonly id: string;
  readonly name: "Free" | "Pro" | "Team";
  readonly priceIdr: number;
  readonly monthlyMinutes: number;
  readonly maxFileMinutes: number;
  readonly retentionDays: number;
  readonly integrationsAllowed: boolean;
  readonly activeTenants: number;
}

export interface CouponItem {
  readonly id: string;
  readonly code: string;
  readonly discountPercent: number;
  readonly maxUses: number;
  readonly usedCount: number;
  readonly status: "Aktif" | "Kedaluwarsa";
}

export interface TransactionLogItem {
  readonly id: string;
  readonly workspace: string;
  readonly plan: string;
  readonly amount: string;
  readonly status: "Lunas" | "Menunggu" | "Gagal";
  readonly date: string;
}

export interface AiCostRow {
  readonly id: string;
  readonly workspace: string;
  readonly plan: "Free" | "Pro" | "Team";
  readonly sttMinutes: number;
  readonly llmTokensK: number;
  readonly apiCostUsd: number;
  readonly revenueUsd: number;
}

export interface MasterPromptItem {
  readonly id: string;
  readonly name: string;
  readonly targetPlan: "Free" | "Pro" | "Team";
  readonly model: string;
  readonly promptPreview: string;
  readonly usageCount: number;
  readonly isActive: boolean;
}

export interface ServiceHealthItem {
  readonly id: string;
  readonly service: string;
  readonly endpoint: string;
  readonly latencyMs: number;
  readonly status: "Sehat" | "Terganggu";
}

export interface AuditLogEntry {
  readonly id: string;
  readonly actor: string;
  readonly action: string;
  readonly target: string;
  readonly reason: string;
  readonly severity: "Info" | "Peringatan" | "Kritis";
  readonly createdAt: string;
}

export interface PendingQuotaRequest {
  readonly id: string;
  readonly workspace: string;
  readonly owner: string;
  readonly requestText: string;
  readonly reason: string;
  readonly initials: string;
  readonly avatarBg: string;
}

export interface TopWorkspacePoint {
  readonly name: string;
  readonly initials: string;
  readonly score: number;
  readonly minutes: number;
  readonly color: string;
}

export interface ScheduledCronEvent {
  readonly id: string;
  readonly title: string;
  readonly scheduleTime: string;
  readonly extraCount: string;
  readonly workflowCode: string;
}

export interface StorageWorkspaceItem {
  readonly id: string;
  readonly workspace: string;
  readonly plan: "Free" | "Pro" | "Team";
  readonly filesCount: number;
  readonly usedGb: number;
  readonly limitGb: number;
  readonly orphanFiles: number;
  readonly oldestFileDate: string;
}

export interface OAuthProviderConfig {
  readonly id: string;
  readonly provider: string;
  readonly clientIdPreview: string;
  readonly connectedWorkspaces: number;
  readonly expiredTokens: number;
  readonly enabled: boolean;
}

export interface TenantTokenErrorItem {
  readonly id: string;
  readonly workspace: string;
  readonly ownerEmail: string;
  readonly provider: string;
  readonly errorReason: string;
  readonly failedAt: string;
  readonly notified: boolean;
}

export interface CronJobConfig {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly scheduleLabel: string;
  readonly timezoneBreakdown: string;
  readonly sentToday: number;
  readonly failedToday: number;
  readonly isPaused: boolean;
}

export interface ReminderDeliveryLog {
  readonly id: string;
  readonly workspace: string;
  readonly picEmail: string;
  readonly channel: "Email" | "Slack" | "WhatsApp";
  readonly timezone: "WIB" | "WITA" | "WIT";
  readonly status: "Terkirim" | "Gagal";
  readonly sentAt: string;
}

export interface FeatureFlagItem {
  readonly id: string;
  readonly key: string;
  readonly label: string;
  readonly description: string;
  readonly rolloutScope: "Semua Pengguna" | "Hanya Pro & Team" | "Whitelist Beta";
  readonly enabled: boolean;
}

export interface BroadcastAnnouncement {
  readonly id: string;
  readonly title: string;
  readonly message: string;
  readonly alertType: "Info" | "Peringatan" | "Pemeliharaan";
  readonly targetRole: "Semua Pengguna" | "Khusus Admin Workspace";
  readonly active: boolean;
}

export interface SupportTicketItem {
  readonly id: string;
  readonly workspace: string;
  readonly reporter: string;
  readonly category: "Transkripsi Error" | "Billing & Kuota" | "Sinkronisasi OAuth" | "Bug UI";
  readonly jobId: string;
  readonly technicalTrace: string;
  readonly priority: "Tinggi" | "Sedang" | "Rendah";
  readonly status: "Terbuka" | "Ditangani" | "Selesai";
}

export interface BlockedIpItem {
  readonly id: string;
  readonly ipAddress: string;
  readonly reason: string;
  readonly attempts: number;
  readonly blockedAt: string;
}

export interface PartnerApiKeyItem {
  readonly id: string;
  readonly name: string;
  readonly prefix: string;
  readonly rateLimitRpm: number;
  readonly lastUsed: string;
  readonly active: boolean;
}

export interface InternalAdminUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role:
    | "Root Owner"
    | "Pipeline DevOps"
    | "Keuangan & Billing"
    | "Dukungan Pelanggan";
  readonly twoFactorEnabled: boolean;
  readonly lastLoginIp: string;
  readonly status: "Aktif" | "Nonaktif";
}

export type FinancePeriodKey = "Mingguan" | "Bulanan" | "Kuartalan" | "Tahunan";

export interface FinanceCashflowPoint {
  readonly label: string;
  readonly pendapatanJuta: number;
  readonly pengeluaranJuta: number;
  readonly labaBersihJuta: number;
  readonly pajakJuta: number;
}

export interface RevenueContributorPoint {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly amountJuta: number;
  readonly sharePercent: number;
  readonly color: string;
}

export interface PaymentChannelMetric {
  readonly channel: string;
  readonly volumeJuta: number;
  readonly transactions: number;
  readonly feePercent: number;
}

export interface ExpenseAllocationMetric {
  readonly category: string;
  readonly amountJuta: number;
  readonly sharePercent: number;
}

export interface MarginDriverMetric {
  readonly id: string;
  readonly title: string;
  readonly impactLabel: string;
  readonly isPositive: boolean;
  readonly detail: string;
  readonly actionHref: string;
  readonly actionLabel: string;
}

export interface FinancialLedgerEntry {
  readonly id: string;
  readonly entryType: "Pemasukan" | "Pengeluaran" | "Refund";
  readonly workspaceOrVendor: string;
  readonly category: string;
  readonly paymentChannel: string;
  readonly grossAmountIdr: number;
  readonly taxIdr: number;
  readonly netAmountIdr: number;
  readonly status: "Selesai" | "Tertunda" | "Refund";
  readonly recordedAt: string;
  readonly notes: string;
}
