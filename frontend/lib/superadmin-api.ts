import {
  requestJson,
  type ApiEnvelope,
  type PaginationMeta,
} from "@/lib/api-client";
import type {
  AiCostRow,
  AuditLogEntry,
  BlockedIpItem,
  BroadcastAnnouncement,
  CronJobConfig,
  FeatureFlagItem,
  InternalAdminUser,
  MasterPromptItem,
  OAuthProviderConfig,
  PartnerApiKeyItem,
  PendingQuotaRequest,
  PipelineJobItem,
  ReminderDeliveryLog,
  ScheduledCronEvent,
  ServiceHealthItem,
  StorageWorkspaceItem,
  SupportTicketItem,
  TenantTokenErrorItem,
  TopWorkspacePoint,
} from "@/types/superadmin";

export interface SuperadminSummaryData {
  readonly failedJobsCount: number;
  readonly openTicketsCount: number;
  readonly pendingQuotaCount: number;
  readonly maintenanceMode: boolean;
  readonly adminName: string;
  readonly adminInitials: string;
}

export async function fetchSuperadminSummary(): Promise<
  ApiEnvelope<SuperadminSummaryData>
> {
  return requestJson<SuperadminSummaryData>("/api/superadmin/summary", {
    method: "GET",
    cache: "no-store",
  });
}

export interface SuperadminDashboardData {
  readonly period: string;
  readonly planCounts: { readonly free: number; readonly pro: number; readonly team: number };
  readonly stageCounts: {
    readonly transcribing: number;
    readonly summarizing: number;
    readonly distributing: number;
  };
  readonly totalWorkspaces: number;
  readonly totalSignups: number;
  readonly failedJobsToday: number;
  readonly totalMrrIdr: number;
  readonly totalAiCostUsd: number;
  readonly completedJobsTotal: number;
  readonly queuedJobsTotal: number;
  readonly failedJobsTotal: number;
  readonly jobTrends: readonly {
    readonly day: string;
    readonly completed: number;
    readonly queued: number;
    readonly failed: number;
  }[];
  readonly providerCosts: readonly { readonly name: string; readonly percent: number }[];
  readonly topWorkspaces: readonly TopWorkspacePoint[];
  readonly scheduledCrons: readonly ScheduledCronEvent[];
  readonly recentJobs: readonly PipelineJobItem[];
  readonly pendingQuotaRequests: readonly (PendingQuotaRequest & {
    readonly workspaceId: string;
    readonly requestedMinutes: number;
  })[];
  readonly monthlyRevenueSeries: readonly { readonly v: number }[];
  readonly dailyCostSeries: readonly { readonly v: number }[];
}

export async function fetchSuperadminDashboard(
  period: string,
): Promise<ApiEnvelope<SuperadminDashboardData>> {
  const qs = new URLSearchParams({ period });
  return requestJson<SuperadminDashboardData>(
    `/api/superadmin/dashboard?${qs.toString()}`,
    { method: "GET", cache: "no-store" },
  );
}

export async function resolveQuotaRequest(
  requestId: string,
  action: "approve" | "reject",
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/dashboard/quota-requests", {
    method: "POST",
    body: JSON.stringify({ requestId, action }),
  });
}

export interface PipelineOverviewData {
  readonly dailySeries: readonly {
    readonly hour: string;
    readonly success: number;
    readonly failed: number;
  }[];
  readonly jobs: readonly PipelineJobItem[];
  readonly pagination?: PaginationMeta;
}

export async function fetchSuperadminPipeline(params?: {
  readonly page?: number;
  readonly limit?: number;
  readonly status?: string;
}): Promise<ApiEnvelope<PipelineOverviewData>> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.status && params.status !== "Semua") {
    qs.set("status", params.status);
  }
  const query = qs.toString();
  return requestJson<PipelineOverviewData>(
    `/api/superadmin/pipeline${query ? `?${query}` : ""}`,
    {
      method: "GET",
      cache: "no-store",
    },
  );
}

export async function retryPipelineJob(
  jobId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/pipeline/retry", {
    method: "POST",
    body: JSON.stringify({ jobId }),
  });
}

export async function retryAllFailedJobs(): Promise<
  ApiEnvelope<{ readonly retriedCount: number }>
> {
  return requestJson<{ readonly retriedCount: number }>(
    "/api/superadmin/pipeline/retry-all",
    { method: "POST" },
  );
}

export async function fetchSuperadminAiCost(): Promise<
  ApiEnvelope<readonly AiCostRow[]>
> {
  return requestJson<readonly AiCostRow[]>("/api/superadmin/ai-cost", {
    method: "GET",
    cache: "no-store",
  });
}

export async function fetchSuperadminPrompts(): Promise<
  ApiEnvelope<readonly MasterPromptItem[]>
> {
  return requestJson<readonly MasterPromptItem[]>("/api/superadmin/prompts", {
    method: "GET",
    cache: "no-store",
  });
}

export async function updateSuperadminPrompt(
  prompt: MasterPromptItem,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/prompts/update", {
    method: "POST",
    body: JSON.stringify(prompt),
  });
}

export interface SchedulerOverviewData {
  readonly crons: readonly CronJobConfig[];
  readonly timezoneSeries: readonly {
    readonly zona: string;
    readonly email: number;
    readonly slack: number;
    readonly wa: number;
  }[];
  readonly deliveryLogs: readonly ReminderDeliveryLog[];
}

export async function fetchSuperadminScheduler(): Promise<
  ApiEnvelope<SchedulerOverviewData>
> {
  return requestJson<SchedulerOverviewData>("/api/superadmin/scheduler", {
    method: "GET",
    cache: "no-store",
  });
}

export async function toggleSuperadminCron(
  cronId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/scheduler/toggle", {
    method: "POST",
    body: JSON.stringify({ cronId }),
  });
}

export async function runSuperadminCronNow(
  cronId: string,
): Promise<ApiEnvelope<{ readonly message: string }>> {
  return requestJson<{ readonly message: string }>(
    "/api/superadmin/scheduler/run",
    {
      method: "POST",
      body: JSON.stringify({ cronId }),
    },
  );
}

export interface IntegrationsOverviewData {
  readonly providers: readonly OAuthProviderConfig[];
  readonly tokenErrors: readonly TenantTokenErrorItem[];
  readonly webhookSecretPreview: string;
}

export async function fetchSuperadminIntegrations(): Promise<
  ApiEnvelope<IntegrationsOverviewData>
> {
  return requestJson<IntegrationsOverviewData>("/api/superadmin/integrations", {
    method: "GET",
    cache: "no-store",
  });
}

export async function toggleSuperadminOAuthProvider(
  providerId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/integrations/toggle", {
    method: "POST",
    body: JSON.stringify({ providerId }),
  });
}

export async function rotateWebhookSecret(): Promise<
  ApiEnvelope<{ readonly webhookSecretPreview: string }>
> {
  return requestJson<{ readonly webhookSecretPreview: string }>(
    "/api/superadmin/integrations/rotate-secret",
    { method: "POST" },
  );
}

export interface StorageOverviewData {
  readonly workspaces: readonly StorageWorkspaceItem[];
  readonly freeDays: number;
  readonly proDays: number;
  readonly teamDays: number;
}

export async function fetchSuperadminStorage(): Promise<
  ApiEnvelope<StorageOverviewData>
> {
  return requestJson<StorageOverviewData>("/api/superadmin/storage", {
    method: "GET",
    cache: "no-store",
  });
}

export async function purgeOrphanStorage(
  workspaceId = "",
): Promise<ApiEnvelope<{ readonly purgedCount: number }>> {
  return requestJson<{ readonly purgedCount: number }>(
    "/api/superadmin/storage/purge-orphans",
    {
      method: "POST",
      body: JSON.stringify({ workspaceId }),
    },
  );
}

export async function updateRetentionPolicy(payload: {
  readonly freeDays: number;
  readonly proDays: number;
  readonly teamDays: number;
}): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/storage/retention", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface ReleasesOverviewData {
  readonly flags: readonly FeatureFlagItem[];
  readonly announcements: readonly BroadcastAnnouncement[];
}

export async function fetchSuperadminReleases(): Promise<
  ApiEnvelope<ReleasesOverviewData>
> {
  return requestJson<ReleasesOverviewData>("/api/superadmin/releases", {
    method: "GET",
    cache: "no-store",
  });
}

export async function toggleSuperadminFlag(
  flagId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/releases/flags/toggle", {
    method: "POST",
    body: JSON.stringify({ flagId }),
  });
}

export async function createSuperadminAnnouncement(payload: {
  readonly title: string;
  readonly message: string;
  readonly alertType: BroadcastAnnouncement["alertType"];
  readonly targetRole: BroadcastAnnouncement["targetRole"];
}): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/releases/announcements", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function toggleSuperadminAnnouncement(
  announcementId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/releases/announcements/toggle", {
    method: "POST",
    body: JSON.stringify({ announcementId }),
  });
}

export interface SystemConfigOverviewData {
  readonly maintenanceMode: boolean;
  readonly maxFileMb: number;
  readonly allowedFormats: string;
  readonly services: readonly ServiceHealthItem[];
}

export async function fetchSuperadminSystemConfig(): Promise<
  ApiEnvelope<SystemConfigOverviewData>
> {
  return requestJson<SystemConfigOverviewData>(
    "/api/superadmin/system-config",
    { method: "GET", cache: "no-store" },
  );
}

export async function updateSuperadminSystemConfig(
  maintenanceMode: boolean,
  maxFileMb: number,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/system-config/update", {
    method: "POST",
    body: JSON.stringify({ maintenanceMode, maxFileMb }),
  });
}

export type SupportTicketWithWs = SupportTicketItem & {
  readonly workspaceId: string;
};

export async function fetchSuperadminSupportTickets(): Promise<
  ApiEnvelope<readonly SupportTicketWithWs[]>
> {
  return requestJson<readonly SupportTicketWithWs[]>("/api/superadmin/support", {
    method: "GET",
    cache: "no-store",
  });
}

export async function resolveSuperadminTicket(
  ticketId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/support/resolve", {
    method: "POST",
    body: JSON.stringify({ ticketId }),
  });
}

export async function startReadOnlyImpersonation(payload: {
  readonly ticketId?: string;
  readonly workspaceId?: string;
  readonly reason: string;
}): Promise<
  ApiEnvelope<{
    readonly impersonationToken: string;
    readonly workspaceId: string;
    readonly workspaceName: string;
    readonly expiresInMinutes: number;
  }>
> {
  return requestJson("/api/superadmin/support/impersonate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface SecurityOverviewData {
  readonly blockDisposableEmail: boolean;
  readonly maxUploadsPerHour: number;
  readonly blockedIps: readonly BlockedIpItem[];
  readonly apiKeys: readonly PartnerApiKeyItem[];
}

export async function fetchSuperadminSecurity(): Promise<
  ApiEnvelope<SecurityOverviewData>
> {
  return requestJson<SecurityOverviewData>("/api/superadmin/security", {
    method: "GET",
    cache: "no-store",
  });
}

export async function updateSuperadminSecurityPolicy(
  blockDisposableEmail: boolean,
  maxUploadsPerHour: number,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/security/policy", {
    method: "POST",
    body: JSON.stringify({ blockDisposableEmail, maxUploadsPerHour }),
  });
}

export async function unblockSuperadminIp(
  id: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/security/unblock-ip", {
    method: "POST",
    body: JSON.stringify({ id }),
  });
}

export async function createSuperadminApiKey(
  name: string,
  rateLimitRpm = 120,
): Promise<ApiEnvelope<PartnerApiKeyItem & { readonly plainKey?: string }>> {
  return requestJson<PartnerApiKeyItem & { readonly plainKey?: string }>(
    "/api/superadmin/security/api-keys",
    {
      method: "POST",
      body: JSON.stringify({ name, rateLimitRpm }),
    },
  );
}

export async function toggleSuperadminApiKey(
  keyId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/security/api-keys/toggle", {
    method: "POST",
    body: JSON.stringify({ keyId }),
  });
}

export async function fetchSuperadminTeam(): Promise<
  ApiEnvelope<readonly InternalAdminUser[]>
> {
  return requestJson<readonly InternalAdminUser[]>("/api/superadmin/team", {
    method: "GET",
    cache: "no-store",
  });
}

export async function inviteSuperadminAdmin(payload: {
  readonly name: string;
  readonly email: string;
  readonly role: InternalAdminUser["role"];
}): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/team/invite", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function toggleSuperadminAdminStatus(
  userId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/team/toggle-status", {
    method: "POST",
    body: JSON.stringify({ userId }),
  });
}

export interface AuditLogsOverviewData {
  readonly series: readonly {
    readonly day: string;
    readonly info: number;
    readonly warning: number;
    readonly critical: number;
  }[];
  readonly logs: readonly AuditLogEntry[];
  readonly pagination?: PaginationMeta;
}

export async function fetchSuperadminAuditLogs(params?: {
  readonly page?: number;
  readonly limit?: number;
  readonly severity?: string;
}): Promise<ApiEnvelope<AuditLogsOverviewData>> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.severity && params.severity !== "Semua") {
    qs.set("severity", params.severity);
  }
  const query = qs.toString();
  return requestJson<AuditLogsOverviewData>(
    `/api/superadmin/audit-logs${query ? `?${query}` : ""}`,
    {
      method: "GET",
      cache: "no-store",
    },
  );
}
