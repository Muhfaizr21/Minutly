import {
  requestJson,
  type ApiEnvelope,
  type PaginatedResponse,
} from "@/lib/api-client";
import type {
  ActionItem,
  CalendarEventItem,
  InvoiceItem,
  MeetingComment,
  MeetingItem,
  MeetingOverviewPoint,
  MeetingTemplate,
  ShareLinkConfig,
  TeamMember,
  TeamMemberRole,
  TodoPriority,
  TodoStatus,
  UserActivityItem,
  UserSyncLogEntry,
  WorkspaceIntegration,
  WorkspacePlanOption,
  WorkspaceSettings,
} from "@/types/user";

export interface BootstrapCurrentUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: string;
  readonly isOwner: boolean;
  readonly readOnly: boolean;
  readonly impersonating: boolean;
}

export interface BootstrapPlanOption extends WorkspacePlanOption {
  readonly priceIdr: number;
}

export interface BootstrapAnnouncement {
  readonly id: string;
  readonly title: string;
  readonly message: string;
  readonly alertType: string;
}

export interface BootstrapSystemPolicy {
  readonly maintenanceMode: boolean;
  readonly maxFileMb: number;
  readonly allowedFormats: string;
}

export interface QuotaRequestRecord {
  readonly id: string;
  readonly requestedMinutes: number;
  readonly reason: string;
  readonly status: string;
  readonly createdAt: string;
}

export interface UserSupportTicketRecord {
  readonly id: string;
  readonly category: string;
  readonly priority: string;
  readonly status: string;
  readonly createdAt: string;
}

export interface UserBootstrapData {
  readonly CurrentUser: BootstrapCurrentUser;
  readonly Settings: WorkspaceSettings;
  readonly ActivePlan: BootstrapPlanOption;
  readonly Plans: readonly BootstrapPlanOption[];
  readonly QuotaUsedMinutes: number;
  readonly QuotaLimitMinutes: number;
  readonly DailyQuotaSeries: readonly { readonly day: string; readonly minutes: number }[];
  readonly OverviewSeries: Readonly<Record<string, readonly MeetingOverviewPoint[]>>;
  readonly Meetings: readonly MeetingItem[];
  readonly Comments: readonly MeetingComment[];
  readonly ShareConfigs: Readonly<Record<string, ShareLinkConfig>>;
  readonly Todos: readonly ActionItem[];
  readonly Templates: readonly MeetingTemplate[];
  readonly Integrations: readonly (WorkspaceIntegration & { readonly globalEnabled?: boolean })[];
  readonly TeamMembers: readonly TeamMember[];
  readonly CalendarEvents: readonly CalendarEventItem[];
  readonly ConnectedCalendars: { readonly google: boolean; readonly outlook: boolean };
  readonly SyncLogs: readonly UserSyncLogEntry[];
  readonly Activities: readonly UserActivityItem[];
  readonly Invoices: readonly InvoiceItem[];
  readonly Announcements: readonly BootstrapAnnouncement[];
  readonly FeatureFlags: Readonly<Record<string, boolean>>;
  readonly SystemPolicy: BootstrapSystemPolicy;
  readonly QuotaRequests: readonly QuotaRequestRecord[];
  readonly SupportTickets: readonly UserSupportTicketRecord[];
}

export async function fetchUserBootstrap(): Promise<
  ApiEnvelope<UserBootstrapData>
> {
  return requestJson<UserBootstrapData>("/api/user/bootstrap", {
    method: "GET",
    cache: "no-store",
  });
}

export async function fetchUserMeetingsPaginated(params?: {
  readonly page?: number;
  readonly limit?: number;
  readonly q?: string;
  readonly folder?: string;
  readonly status?: string;
  readonly tag?: string;
}): Promise<ApiEnvelope<PaginatedResponse<MeetingItem>>> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  if (params?.folder && params.folder !== "ALL") qs.set("folder", params.folder);
  if (params?.status && params.status !== "ALL") qs.set("status", params.status);
  if (params?.tag && params.tag !== "ALL") qs.set("tag", params.tag);
  const query = qs.toString();
  return requestJson<PaginatedResponse<MeetingItem>>(
    `/api/user/meetings${query ? `?${query}` : ""}`,
    { method: "GET", cache: "no-store" },
  );
}

export async function fetchUserTodosPaginated(params?: {
  readonly page?: number;
  readonly limit?: number;
  readonly q?: string;
  readonly status?: string;
  readonly priority?: string;
}): Promise<ApiEnvelope<PaginatedResponse<ActionItem>>> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  if (params?.status && params.status !== "ALL") qs.set("status", params.status);
  if (params?.priority && params.priority !== "ALL") qs.set("priority", params.priority);
  const query = qs.toString();
  return requestJson<PaginatedResponse<ActionItem>>(
    `/api/user/todos${query ? `?${query}` : ""}`,
    { method: "GET", cache: "no-store" },
  );
}

export async function apiCreateMeeting(payload: {
  readonly title: string;
  readonly folder?: string;
  readonly tag: string;
  readonly language: string;
  readonly templateName: string;
  readonly durationMinutes: number;
  readonly sourceType: "upload" | "record" | "transcript";
  readonly rawTranscript?: string;
}): Promise<ApiEnvelope<MeetingItem>> {
  return requestJson<MeetingItem>("/api/user/meetings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiRetryMeeting(
  meetingId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/meetings/retry", {
    method: "POST",
    body: JSON.stringify({ meetingId }),
  });
}

export async function apiUpdateMeetingSummary(
  meetingId: string,
  summaryMd: string,
  decisions: readonly string[],
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/meetings/summary", {
    method: "POST",
    body: JSON.stringify({ meetingId, summaryMd, decisions }),
  });
}

export async function apiResummarizeMeeting(
  meetingId: string,
  newTemplateName: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/meetings/resummarize", {
    method: "POST",
    body: JSON.stringify({ meetingId, newTemplateName }),
  });
}

export async function apiRenameSpeaker(
  meetingId: string,
  fromSpeakerLabel: string,
  newSpeakerName: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/meetings/rename-speaker", {
    method: "POST",
    body: JSON.stringify({ meetingId, fromSpeakerLabel, newSpeakerName }),
  });
}

export async function apiAddMeetingComment(
  meetingId: string,
  text: string,
  timestampSec?: number,
): Promise<ApiEnvelope<MeetingComment>> {
  return requestJson<MeetingComment>("/api/user/meetings/comments", {
    method: "POST",
    body: JSON.stringify({ meetingId, text, timestampSec }),
  });
}

export async function apiUpdateShareConfig(
  meetingId: string,
  config: ShareLinkConfig,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/meetings/share", {
    method: "POST",
    body: JSON.stringify({ meetingId, config }),
  });
}

export async function apiSyncMeeting(
  meetingId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/meetings/sync", {
    method: "POST",
    body: JSON.stringify({ meetingId }),
  });
}

export async function apiCreateTodo(payload: {
  readonly title: string;
  readonly description: string;
  readonly meetingId: string;
  readonly assigneeId: string;
  readonly dueDate: string;
  readonly priority: TodoPriority;
  readonly status: TodoStatus;
  readonly categoryTag: string;
}): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/todos", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiUpdateTodoStatus(
  todoId: string,
  status: TodoStatus,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/todos/status", {
    method: "POST",
    body: JSON.stringify({ todoId, status }),
  });
}

export async function apiBulkTodosDone(
  todoIds: readonly string[],
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/todos/bulk-done", {
    method: "POST",
    body: JSON.stringify({ todoIds }),
  });
}

export async function apiBulkAssignTodos(
  todoIds: readonly string[],
  assigneeId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/todos/bulk-assign", {
    method: "POST",
    body: JSON.stringify({ todoIds, assigneeId }),
  });
}

export async function apiBulkSyncTodos(
  todoIds: readonly string[],
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/todos/bulk-sync", {
    method: "POST",
    body: JSON.stringify({ todoIds }),
  });
}

export async function apiAddCalendarEvent(payload: {
  readonly title: string;
  readonly dateLabel: string;
  readonly timeRange: string;
  readonly platform: string;
  readonly meetingUrl: string;
  readonly templateName: string;
}): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/calendar", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiToggleCalendarAutoJoin(
  eventId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/calendar/toggle-autojoin", {
    method: "POST",
    body: JSON.stringify({ eventId }),
  });
}

export async function apiToggleCalendarSource(
  source: "google" | "outlook",
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/calendar/toggle-source", {
    method: "POST",
    body: JSON.stringify({ source }),
  });
}

export async function apiCreateTemplate(payload: {
  readonly name: string;
  readonly description: string;
  readonly sections: readonly string[];
  readonly aiInstruction: string;
}): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/templates", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiToggleIntegrationConnection(
  integrationId: string,
  targetLabel?: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/integrations/toggle", {
    method: "POST",
    body: JSON.stringify({ integrationId, targetLabel }),
  });
}

export async function apiToggleIntegrationAutoSync(
  integrationId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/integrations/autosync", {
    method: "POST",
    body: JSON.stringify({ integrationId }),
  });
}

export async function apiInviteTeamMember(payload: {
  readonly name: string;
  readonly email: string;
  readonly title: string;
  readonly role: TeamMemberRole;
}): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/team/invite", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiUpdateMemberRole(
  memberId: string,
  role: TeamMemberRole,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/team/role", {
    method: "POST",
    body: JSON.stringify({ memberId, role }),
  });
}

export async function apiRemoveMember(
  memberId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/team/remove", {
    method: "POST",
    body: JSON.stringify({ memberId }),
  });
}

export async function apiChangePlan(payload: {
  readonly planId: WorkspacePlanOption["id"];
  readonly couponCode?: string;
  readonly paymentChannel?: string;
}): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/billing/change-plan", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiRequestQuota(
  requestedMinutes: number,
  reason: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/billing/request-quota", {
    method: "POST",
    body: JSON.stringify({ requestedMinutes, reason }),
  });
}

export async function apiUpdateProfileSettings(
  payload: Partial<WorkspaceSettings>,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/settings/profile", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiUpdatePassword(
  currentPassword: string,
  newPassword: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/settings/password", {
    method: "POST",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function apiCreateSupportTicket(payload: {
  readonly category: string;
  readonly priority: string;
  readonly message: string;
}): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/user/settings/support-ticket", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface PublicShareResponse {
  readonly requiresPin: boolean;
  readonly pinValid: boolean;
  readonly expiryLabel: string;
  readonly showTranscript: boolean;
  readonly meeting?: MeetingItem;
  readonly todos?: readonly ActionItem[];
}

export async function fetchPublicShare(
  meetingId: string,
  pin?: string,
): Promise<ApiEnvelope<PublicShareResponse>> {
  const qs = new URLSearchParams({ id: meetingId });
  if (pin) qs.set("pin", pin);
  return requestJson<PublicShareResponse>(
    `/api/public/share?${qs.toString()}`,
    {
      method: "GET",
      explicitToken: null,
      cache: "no-store",
    },
  );
}
