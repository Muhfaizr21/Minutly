"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  apiAddCalendarEvent,
  apiAddMeetingComment,
  apiBulkAssignTodos,
  apiBulkSyncTodos,
  apiBulkTodosDone,
  apiChangePlan,
  apiCreateMeeting,
  apiCreateSupportTicket,
  apiCreateTemplate,
  apiCreateTodo,
  apiInviteTeamMember,
  apiRemoveMember,
  apiRenameSpeaker,
  apiRequestQuota,
  apiResummarizeMeeting,
  apiRetryMeeting,
  apiSyncMeeting,
  apiToggleCalendarAutoJoin,
  apiToggleCalendarSource,
  apiToggleIntegrationAutoSync,
  apiToggleIntegrationConnection,
  apiUpdateMemberRole,
  apiUpdatePassword,
  apiUpdateProfileSettings,
  apiUpdateShareConfig,
  apiUpdateMeetingSummary,
  apiUpdateTodoStatus,
  fetchUserBootstrap,
  type BootstrapAnnouncement,
  type BootstrapCurrentUser,
  type BootstrapPlanOption,
  type BootstrapSystemPolicy,
  type QuotaRequestRecord,
  type UserBootstrapData,
  type UserSupportTicketRecord,
} from "@/lib/user-api";
import type {
  ActionItem,
  CalendarEventItem,
  InvoiceItem,
  MeetingComment,
  MeetingFolder,
  MeetingItem,
  MeetingLanguage,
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

export interface CreateMeetingPayload {
  readonly title: string;
  readonly folder?: MeetingFolder;
  readonly tag: MeetingItem["tag"];
  readonly language: MeetingLanguage;
  readonly templateName: string;
  readonly durationMinutes: number;
  readonly sourceType: "upload" | "record" | "transcript";
  readonly rawTranscript?: string;
}

export interface CreateCalendarEventPayload {
  readonly title: string;
  readonly dateLabel: string;
  readonly timeRange: string;
  readonly platform: CalendarEventItem["platform"];
  readonly meetingUrl: string;
  readonly templateName: string;
}

export interface CreateTodoPayload {
  readonly title: string;
  readonly description: string;
  readonly meetingId: string;
  readonly assigneeId: string;
  readonly dueDate: string;
  readonly priority: TodoPriority;
  readonly status: TodoStatus;
  readonly categoryTag: string;
}

const FALLBACK_PLAN: BootstrapPlanOption = {
  id: "free",
  name: "Starter Free",
  priceIdr: 0,
  priceLabel: "Rp 0 / bulan",
  monthlyMinutes: 120,
  maxFileMinutes: 30,
  retentionDays: 7,
  features: [],
};

const FALLBACK_SETTINGS: WorkspaceSettings = {
  fullName: "Pengguna Minutly",
  jobTitle: "Anggota Workspace",
  email: "",
  workspaceName: "Workspace",
  defaultLanguage: "Auto",
  timezone: "WIB (Asia/Jakarta)",
  dailyReminderEnabled: true,
  reminderTime: "08:00",
  autoSyncOnComplete: false,
};

interface UserWorkspaceContextValue {
  readonly isLoading: boolean;
  readonly isSuspended: boolean;
  readonly errorBanner: string | null;
  readonly currentUser: BootstrapCurrentUser | null;
  readonly meetings: readonly MeetingItem[];
  readonly todos: readonly ActionItem[];
  readonly templates: readonly MeetingTemplate[];
  readonly integrations: readonly WorkspaceIntegration[];
  readonly teamMembers: readonly TeamMember[];
  readonly activities: readonly UserActivityItem[];
  readonly comments: readonly MeetingComment[];
  readonly shareConfigs: Readonly<Record<string, ShareLinkConfig>>;
  readonly calendarEvents: readonly CalendarEventItem[];
  readonly syncLogs: readonly UserSyncLogEntry[];
  readonly connectedCalendars: { readonly google: boolean; readonly outlook: boolean };
  readonly settings: WorkspaceSettings;
  readonly activePlan: BootstrapPlanOption;
  readonly plans: readonly BootstrapPlanOption[];
  readonly quotaUsedMinutes: number;
  readonly quotaLimitMinutes: number;
  readonly dailyQuotaSeries: readonly { readonly day: string; readonly minutes: number }[];
  readonly overviewSeries: Readonly<Record<string, readonly MeetingOverviewPoint[]>>;
  readonly invoices: readonly InvoiceItem[];
  readonly announcements: readonly BootstrapAnnouncement[];
  readonly featureFlags: Readonly<Record<string, boolean>>;
  readonly systemPolicy: BootstrapSystemPolicy;
  readonly quotaRequests: readonly QuotaRequestRecord[];
  readonly supportTickets: readonly UserSupportTicketRecord[];
  readonly globalSearch: string;
  readonly isNewMeetingModalOpen: boolean;
  clearErrorBanner: () => void;
  refreshBootstrap: () => Promise<void>;
  setGlobalSearch: (value: string) => void;
  openNewMeetingModal: () => void;
  closeNewMeetingModal: () => void;
  createMeeting: (payload: CreateMeetingPayload) => Promise<MeetingItem | null>;
  retryFailedMeeting: (meetingId: string) => Promise<void>;
  resummarizeMeeting: (meetingId: string, newTemplateName: string) => Promise<void>;
  updateMeetingSummary: (
    meetingId: string,
    summaryMd: string,
    decisions: readonly string[],
  ) => Promise<void>;
  bulkRenameSpeaker: (
    meetingId: string,
    fromSpeakerLabel: string,
    newSpeakerName: string,
  ) => Promise<void>;
  addMeetingComment: (
    meetingId: string,
    text: string,
    timestampSec?: number,
  ) => Promise<void>;
  updateShareConfig: (meetingId: string, config: ShareLinkConfig) => Promise<void>;
  toggleCalendarAutoJoin: (eventId: string) => Promise<void>;
  toggleCalendarSource: (source: "google" | "outlook") => Promise<void>;
  addCalendarMeetingLink: (payload: CreateCalendarEventPayload) => Promise<void>;
  sendMeetingToIntegrations: (meetingId: string) => Promise<void>;
  createTodo: (payload: CreateTodoPayload) => Promise<void>;
  updateTodoStatus: (todoId: string, status: TodoStatus) => Promise<void>;
  bulkMarkTodosDone: (todoIds: readonly string[]) => Promise<void>;
  bulkAssignTodos: (todoIds: readonly string[], assigneeId: string) => Promise<void>;
  bulkSyncTodos: (todoIds: readonly string[]) => Promise<void>;
  createTemplate: (
    template: Omit<MeetingTemplate, "id" | "category" | "usageCount">,
  ) => Promise<void>;
  toggleIntegrationConnection: (
    integrationId: string,
    targetLabel?: string,
  ) => Promise<void>;
  toggleIntegrationAutoSync: (integrationId: string) => Promise<void>;
  inviteTeamMember: (
    name: string,
    email: string,
    title: string,
    role: TeamMemberRole,
  ) => Promise<void>;
  updateMemberRole: (memberId: string, role: TeamMemberRole) => Promise<void>;
  removeTeamMember: (memberId: string) => Promise<void>;
  changeWorkspacePlan: (
    planId: WorkspacePlanOption["id"],
    couponCode?: string,
  ) => Promise<boolean>;
  requestQuotaMinutes: (minutes: number, reason: string) => Promise<boolean>;
  updateWorkspaceSettings: (next: Partial<WorkspaceSettings>) => Promise<boolean>;
  updateAccountPassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<{ readonly ok: boolean; readonly error?: string }>;
  submitSupportTicket: (
    category: string,
    priority: string,
    message: string,
  ) => Promise<boolean>;
}

const UserWorkspaceContext = createContext<UserWorkspaceContextValue | null>(
  null,
);

const DEFAULT_OVERVIEW_SERIES: Readonly<Record<string, readonly MeetingOverviewPoint[]>> = {
  "Minggu Ini": [],
  "Bulan Ini": [],
  "Kuartal Ini": [],
};

export function UserWorkspaceProvider({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const [bootstrap, setBootstrap] = useState<UserBootstrapData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSuspended, setIsSuspended] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState<string>("");
  const [isNewMeetingModalOpen, setIsNewMeetingModalOpen] =
    useState<boolean>(false);

  const applyBootstrap = useCallback((data: UserBootstrapData) => {
    setBootstrap(data);
    setIsSuspended(false);
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await fetchUserBootstrap();
      if (!res.success || !res.data) {
        if (res.error?.includes("WORKSPACE_SUSPENDED")) {
          setIsSuspended(true);
        }
        setErrorBanner(res.error ?? "Gagal memuat data workspace");
        return;
      }
      applyBootstrap(res.data);
    } catch {
      setErrorBanner("Tidak dapat terhubung ke server Golang MVC API.");
    }
  }, [applyBootstrap]);

  useEffect(() => {
    let active = true;
    fetchUserBootstrap()
      .then((res) => {
        if (!active) return;
        if (!res.success || !res.data) {
          if (res.error?.includes("WORKSPACE_SUSPENDED")) {
            setIsSuspended(true);
          }
          setErrorBanner(res.error ?? "Gagal memuat data workspace");
          return;
        }
        applyBootstrap(res.data);
      })
      .catch(() => {
        if (!active) return;
        setErrorBanner("Gagal terhubung ke server Golang MVC.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyBootstrap]);

  const runAction = useCallback(
    async (
      fn: () => Promise<{ readonly success: boolean; readonly error?: string }>,
    ): Promise<boolean> => {
      setErrorBanner(null);
      try {
        const res = await fn();
        if (!res.success) {
          setErrorBanner(res.error ?? "Permintaan gagal diproses");
          return false;
        }
        await refreshBootstrap();
        return true;
      } catch {
        setErrorBanner("Gagal berkomunikasi dengan server API");
        return false;
      }
    },
    [refreshBootstrap],
  );

  const createMeeting = useCallback(
    async (payload: CreateMeetingPayload): Promise<MeetingItem | null> => {
      setErrorBanner(null);
      try {
        const res = await apiCreateMeeting(payload);
        if (!res.success || !res.data) {
          setErrorBanner(res.error ?? "Gagal membuat rapat");
          return null;
        }
        await refreshBootstrap();
        return res.data;
      } catch {
        setErrorBanner("Gagal mengirim rapat ke server API");
        return null;
      }
    },
    [refreshBootstrap],
  );

  const retryFailedMeeting = useCallback(
    async (meetingId: string) => {
      await runAction(() => apiRetryMeeting(meetingId));
    },
    [runAction],
  );

  const resummarizeMeeting = useCallback(
    async (meetingId: string, newTemplateName: string) => {
      await runAction(() => apiResummarizeMeeting(meetingId, newTemplateName));
    },
    [runAction],
  );

  const updateMeetingSummary = useCallback(
    async (
      meetingId: string,
      summaryMd: string,
      decisions: readonly string[],
    ) => {
      await runAction(() =>
        apiUpdateMeetingSummary(meetingId, summaryMd, decisions),
      );
    },
    [runAction],
  );

  const bulkRenameSpeaker = useCallback(
    async (
      meetingId: string,
      fromSpeakerLabel: string,
      newSpeakerName: string,
    ) => {
      await runAction(() =>
        apiRenameSpeaker(meetingId, fromSpeakerLabel, newSpeakerName),
      );
    },
    [runAction],
  );

  const addMeetingComment = useCallback(
    async (meetingId: string, text: string, timestampSec?: number) => {
      await runAction(() => apiAddMeetingComment(meetingId, text, timestampSec));
    },
    [runAction],
  );

  const updateShareConfig = useCallback(
    async (meetingId: string, config: ShareLinkConfig) => {
      await runAction(() => apiUpdateShareConfig(meetingId, config));
    },
    [runAction],
  );

  const toggleCalendarAutoJoin = useCallback(
    async (eventId: string) => {
      await runAction(() => apiToggleCalendarAutoJoin(eventId));
    },
    [runAction],
  );

  const toggleCalendarSource = useCallback(
    async (source: "google" | "outlook") => {
      await runAction(() => apiToggleCalendarSource(source));
    },
    [runAction],
  );

  const addCalendarMeetingLink = useCallback(
    async (payload: CreateCalendarEventPayload) => {
      await runAction(() => apiAddCalendarEvent(payload));
    },
    [runAction],
  );

  const sendMeetingToIntegrations = useCallback(
    async (meetingId: string) => {
      await runAction(() => apiSyncMeeting(meetingId));
    },
    [runAction],
  );

  const createTodo = useCallback(
    async (payload: CreateTodoPayload) => {
      await runAction(() => apiCreateTodo(payload));
    },
    [runAction],
  );

  const updateTodoStatus = useCallback(
    async (todoId: string, status: TodoStatus) => {
      await runAction(() => apiUpdateTodoStatus(todoId, status));
    },
    [runAction],
  );

  const bulkMarkTodosDone = useCallback(
    async (todoIds: readonly string[]) => {
      await runAction(() => apiBulkTodosDone(todoIds));
    },
    [runAction],
  );

  const bulkAssignTodos = useCallback(
    async (todoIds: readonly string[], assigneeId: string) => {
      await runAction(() => apiBulkAssignTodos(todoIds, assigneeId));
    },
    [runAction],
  );

  const bulkSyncTodos = useCallback(
    async (todoIds: readonly string[]) => {
      await runAction(() => apiBulkSyncTodos(todoIds));
    },
    [runAction],
  );

  const createTemplate = useCallback(
    async (
      template: Omit<MeetingTemplate, "id" | "category" | "usageCount">,
    ) => {
      await runAction(() => apiCreateTemplate(template));
    },
    [runAction],
  );

  const toggleIntegrationConnection = useCallback(
    async (integrationId: string, targetLabel?: string) => {
      await runAction(() =>
        apiToggleIntegrationConnection(integrationId, targetLabel),
      );
    },
    [runAction],
  );

  const toggleIntegrationAutoSync = useCallback(
    async (integrationId: string) => {
      await runAction(() => apiToggleIntegrationAutoSync(integrationId));
    },
    [runAction],
  );

  const inviteTeamMember = useCallback(
    async (
      name: string,
      email: string,
      title: string,
      role: TeamMemberRole,
    ) => {
      await runAction(() =>
        apiInviteTeamMember({ name, email, title, role }),
      );
    },
    [runAction],
  );

  const updateMemberRole = useCallback(
    async (memberId: string, role: TeamMemberRole) => {
      await runAction(() => apiUpdateMemberRole(memberId, role));
    },
    [runAction],
  );

  const removeTeamMember = useCallback(
    async (memberId: string) => {
      await runAction(() => apiRemoveMember(memberId));
    },
    [runAction],
  );

  const changeWorkspacePlan = useCallback(
    async (planId: WorkspacePlanOption["id"], couponCode?: string) => {
      return runAction(() => apiChangePlan({ planId, couponCode }));
    },
    [runAction],
  );

  const requestQuotaMinutes = useCallback(
    async (minutes: number, reason: string) => {
      return runAction(() => apiRequestQuota(minutes, reason));
    },
    [runAction],
  );

  const updateWorkspaceSettings = useCallback(
    async (next: Partial<WorkspaceSettings>) => {
      return runAction(() =>
        apiUpdateProfileSettings({
          ...(bootstrap?.Settings ?? FALLBACK_SETTINGS),
          ...next,
        }),
      );
    },
    [bootstrap?.Settings, runAction],
  );

  const updateAccountPassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const res = await apiUpdatePassword(currentPassword, newPassword);
      if (!res.success) {
        return { ok: false, error: res.error ?? "Gagal mengganti password" };
      }
      return { ok: true };
    },
    [],
  );

  const submitSupportTicket = useCallback(
    async (category: string, priority: string, message: string) => {
      return runAction(() =>
        apiCreateSupportTicket({ category, priority, message }),
      );
    },
    [runAction],
  );

  const value = useMemo<UserWorkspaceContextValue>(
    () => ({
      isLoading,
      isSuspended,
      errorBanner,
      currentUser: bootstrap?.CurrentUser ?? null,
      meetings: bootstrap?.Meetings ?? [],
      todos: bootstrap?.Todos ?? [],
      templates: bootstrap?.Templates ?? [],
      integrations: bootstrap?.Integrations ?? [],
      teamMembers: bootstrap?.TeamMembers ?? [],
      activities: bootstrap?.Activities ?? [],
      comments: bootstrap?.Comments ?? [],
      shareConfigs: bootstrap?.ShareConfigs ?? {},
      calendarEvents: bootstrap?.CalendarEvents ?? [],
      syncLogs: bootstrap?.SyncLogs ?? [],
      connectedCalendars: bootstrap?.ConnectedCalendars ?? {
        google: true,
        outlook: false,
      },
      settings: bootstrap?.Settings ?? FALLBACK_SETTINGS,
      activePlan: bootstrap?.ActivePlan ?? FALLBACK_PLAN,
      plans: bootstrap?.Plans ?? [FALLBACK_PLAN],
      quotaUsedMinutes: bootstrap?.QuotaUsedMinutes ?? 0,
      quotaLimitMinutes: bootstrap?.QuotaLimitMinutes ?? 120,
      dailyQuotaSeries: bootstrap?.DailyQuotaSeries ?? [],
      overviewSeries: bootstrap?.OverviewSeries ?? DEFAULT_OVERVIEW_SERIES,
      invoices: bootstrap?.Invoices ?? [],
      announcements: bootstrap?.Announcements ?? [],
      featureFlags: bootstrap?.FeatureFlags ?? {},
      systemPolicy: bootstrap?.SystemPolicy ?? {
        maintenanceMode: false,
        maxFileMb: 200,
        allowedFormats: ".mp3, .wav, .m4a, .mp4, .webm",
      },
      quotaRequests: bootstrap?.QuotaRequests ?? [],
      supportTickets: bootstrap?.SupportTickets ?? [],
      globalSearch,
      isNewMeetingModalOpen,
      clearErrorBanner: () => setErrorBanner(null),
      refreshBootstrap,
      setGlobalSearch,
      openNewMeetingModal: () => setIsNewMeetingModalOpen(true),
      closeNewMeetingModal: () => setIsNewMeetingModalOpen(false),
      createMeeting,
      retryFailedMeeting,
      resummarizeMeeting,
      updateMeetingSummary,
      bulkRenameSpeaker,
      addMeetingComment,
      updateShareConfig,
      toggleCalendarAutoJoin,
      toggleCalendarSource,
      addCalendarMeetingLink,
      sendMeetingToIntegrations,
      createTodo,
      updateTodoStatus,
      bulkMarkTodosDone,
      bulkAssignTodos,
      bulkSyncTodos,
      createTemplate,
      toggleIntegrationConnection,
      toggleIntegrationAutoSync,
      inviteTeamMember,
      updateMemberRole,
      removeTeamMember,
      changeWorkspacePlan,
      requestQuotaMinutes,
      updateWorkspaceSettings,
      updateAccountPassword,
      submitSupportTicket,
    }),
    [
      isLoading,
      isSuspended,
      errorBanner,
      bootstrap,
      globalSearch,
      isNewMeetingModalOpen,
      refreshBootstrap,
      createMeeting,
      retryFailedMeeting,
      resummarizeMeeting,
      updateMeetingSummary,
      bulkRenameSpeaker,
      addMeetingComment,
      updateShareConfig,
      toggleCalendarAutoJoin,
      toggleCalendarSource,
      addCalendarMeetingLink,
      sendMeetingToIntegrations,
      createTodo,
      updateTodoStatus,
      bulkMarkTodosDone,
      bulkAssignTodos,
      bulkSyncTodos,
      createTemplate,
      toggleIntegrationConnection,
      toggleIntegrationAutoSync,
      inviteTeamMember,
      updateMemberRole,
      removeTeamMember,
      changeWorkspacePlan,
      requestQuotaMinutes,
      updateWorkspaceSettings,
      updateAccountPassword,
      submitSupportTicket,
    ],
  );

  return (
    <UserWorkspaceContext.Provider value={value}>
      {children}
    </UserWorkspaceContext.Provider>
  );
}

export function useUserWorkspace(): UserWorkspaceContextValue {
  const ctx = useContext(UserWorkspaceContext);
  if (!ctx) {
    throw new Error(
      "useUserWorkspace harus digunakan di dalam UserWorkspaceProvider",
    );
  }
  return ctx;
}
