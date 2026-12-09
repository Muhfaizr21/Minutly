"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import {
  INITIAL_ACTION_ITEMS,
  INITIAL_INTEGRATIONS,
  INITIAL_MEETINGS,
  INITIAL_TEAM_MEMBERS,
  INITIAL_TEMPLATES,
  INITIAL_USER_ACTIVITIES,
  INITIAL_WORKSPACE_SETTINGS,
  WORKSPACE_PLANS,
} from "@/lib/user-data";
import type {
  ActionItem,
  MeetingItem,
  MeetingLanguage,
  MeetingTemplate,
  TeamMember,
  TeamMemberRole,
  TodoPriority,
  TodoStatus,
  UserActivityItem,
  WorkspaceIntegration,
  WorkspacePlanOption,
  WorkspaceSettings,
} from "@/types/user";

export interface CreateMeetingPayload {
  readonly title: string;
  readonly tag: MeetingItem["tag"];
  readonly language: MeetingLanguage;
  readonly templateName: string;
  readonly durationMinutes: number;
  readonly sourceType: "upload" | "record" | "transcript";
  readonly rawTranscript?: string;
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

interface UserWorkspaceContextValue {
  readonly meetings: readonly MeetingItem[];
  readonly todos: readonly ActionItem[];
  readonly templates: readonly MeetingTemplate[];
  readonly integrations: readonly WorkspaceIntegration[];
  readonly teamMembers: readonly TeamMember[];
  readonly activities: readonly UserActivityItem[];
  readonly settings: WorkspaceSettings;
  readonly activePlan: WorkspacePlanOption;
  readonly quotaUsedMinutes: number;
  readonly quotaLimitMinutes: number;
  readonly globalSearch: string;
  readonly isNewMeetingModalOpen: boolean;
  setGlobalSearch: (value: string) => void;
  openNewMeetingModal: () => void;
  closeNewMeetingModal: () => void;
  createMeeting: (payload: CreateMeetingPayload) => MeetingItem;
  retryFailedMeeting: (meetingId: string) => void;
  updateMeetingSummary: (
    meetingId: string,
    summaryMd: string,
    decisions: readonly string[],
  ) => void;
  bulkRenameSpeaker: (
    meetingId: string,
    fromSpeakerLabel: string,
    newSpeakerName: string,
  ) => void;
  sendMeetingToIntegrations: (meetingId: string) => void;
  createTodo: (payload: CreateTodoPayload) => void;
  updateTodoStatus: (todoId: string, status: TodoStatus) => void;
  bulkMarkTodosDone: (todoIds: readonly string[]) => void;
  bulkAssignTodos: (todoIds: readonly string[], assigneeId: string) => void;
  bulkSyncTodos: (todoIds: readonly string[]) => void;
  createTemplate: (
    template: Omit<MeetingTemplate, "id" | "category" | "usageCount">,
  ) => void;
  toggleIntegrationConnection: (
    integrationId: string,
    targetLabel?: string,
  ) => void;
  toggleIntegrationAutoSync: (integrationId: string) => void;
  inviteTeamMember: (name: string, email: string, title: string, role: TeamMemberRole) => void;
  updateMemberRole: (memberId: string, role: TeamMemberRole) => void;
  removeTeamMember: (memberId: string) => void;
  changeWorkspacePlan: (planId: WorkspacePlanOption["id"]) => void;
  updateWorkspaceSettings: (next: Partial<WorkspaceSettings>) => void;
}

const UserWorkspaceContext = createContext<UserWorkspaceContextValue | null>(
  null,
);

function formatDueShort(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
}

export function UserWorkspaceProvider({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const [meetings, setMeetings] = useState<readonly MeetingItem[]>(
    INITIAL_MEETINGS,
  );
  const [todos, setTodos] = useState<readonly ActionItem[]>(
    INITIAL_ACTION_ITEMS,
  );
  const [templates, setTemplates] = useState<readonly MeetingTemplate[]>(
    INITIAL_TEMPLATES,
  );
  const [integrations, setIntegrations] = useState<
    readonly WorkspaceIntegration[]
  >(INITIAL_INTEGRATIONS);
  const [teamMembers, setTeamMembers] = useState<readonly TeamMember[]>(
    INITIAL_TEAM_MEMBERS,
  );
  const [activities, setActivities] = useState<readonly UserActivityItem[]>(
    INITIAL_USER_ACTIVITIES,
  );
  const [settings, setSettings] = useState<WorkspaceSettings>(
    INITIAL_WORKSPACE_SETTINGS,
  );
  const [activePlanId, setActivePlanId] =
    useState<WorkspacePlanOption["id"]>("pro");
  const [quotaUsedMinutes, setQuotaUsedMinutes] = useState<number>(260);
  const [globalSearch, setGlobalSearch] = useState<string>("");
  const [isNewMeetingModalOpen, setIsNewMeetingModalOpen] =
    useState<boolean>(false);

  const activePlan = useMemo(
    () =>
      WORKSPACE_PLANS.find((plan) => plan.id === activePlanId) ??
      WORKSPACE_PLANS[1],
    [activePlanId],
  );

  const prependActivity = (
    actorName: string,
    actorInitials: string,
    actorBg: string,
    actionText: string,
    targetLabel: string,
  ) => {
    const entry: UserActivityItem = {
      id: `act-${Date.now()}`,
      actorName,
      actorInitials,
      actorBg,
      actionText,
      targetLabel,
      timeAgo: "Baru saja",
    };
    setActivities((prev) => [entry, ...prev.slice(0, 9)]);
  };

  const createMeeting = (payload: CreateMeetingPayload): MeetingItem => {
    const newId = `mtg-${Date.now().toString().slice(-4)}`;
    const nowLabel = new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const isDirectTranscript = payload.sourceType === "transcript";
    const created: MeetingItem = {
      id: newId,
      title: payload.title.trim(),
      tag: payload.tag,
      dateLabel: `${nowLabel} · Baru saja`,
      durationMinutes: payload.durationMinutes,
      durationSec: payload.durationMinutes * 60,
      language: payload.language,
      templateName: payload.templateName,
      status: isDirectTranscript ? "Completed" : "Processing",
      syncBadge: isDirectTranscript ? "Pending" : "Draft",
      summaryMd: isDirectTranscript
        ? `Ringkasan otomatis dari transkrip mentah (${payload.rawTranscript?.slice(0, 120) ?? ""}...).`
        : "Audio berhasil diunggah ke Object Storage via Presigned URL. Workflow WF-1 n8n sedang memproses STT & ekstraksi notulen.",
      decisions: isDirectTranscript
        ? ["Hasil transkrip mentah siap ditinjau dan disinkronkan ke workspace."]
        : [],
      blockers: [],
      participants: [settings.fullName, "Tim Workspace"],
      transcript: isDirectTranscript
        ? [
            {
              id: `seg-${Date.now()}`,
              speakerLabel: "Speaker 1",
              speakerName: settings.fullName,
              startSec: 0,
              endSec: 45,
              text: payload.rawTranscript?.trim() ?? "",
            },
          ]
        : [],
    };

    setMeetings((prev) => [created, ...prev]);
    setQuotaUsedMinutes((prev) => prev + payload.durationMinutes);
    prependActivity(
      settings.fullName,
      "NK",
      "bg-orange-500",
      `mengirim rapat "${created.title}" ke pipeline WF-1`,
      isDirectTranscript ? "Completed" : "Processing",
    );
    return created;
  };

  const retryFailedMeeting = (meetingId: string) => {
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId
          ? {
              ...m,
              status: "Processing",
              errorMessage: undefined,
              summaryMd:
                "Pipeline WF-1 sedang dijalankan ulang dari file audio tersimpan di Cloudflare R2.",
            }
          : m,
      ),
    );
    prependActivity(
      "Minutly AI (n8n)",
      "AI",
      "bg-violet-600",
      "menjalankan retry workflow WF-1 tanpa unggah ulang",
      "Retry",
    );
  };

  const updateMeetingSummary = (
    meetingId: string,
    summaryMd: string,
    decisions: readonly string[],
  ) => {
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId ? { ...m, summaryMd, decisions } : m,
      ),
    );
    prependActivity(
      settings.fullName,
      "NK",
      "bg-orange-500",
      "memperbarui ringkasan eksekutif & keputusan rapat",
      "Editor Notulen",
    );
  };

  const bulkRenameSpeaker = (
    meetingId: string,
    fromSpeakerLabel: string,
    newSpeakerName: string,
  ) => {
    const trimmed = newSpeakerName.trim();
    if (!trimmed) return;
    setMeetings((prev) =>
      prev.map((m) => {
        if (m.id !== meetingId) return m;
        return {
          ...m,
          transcript: m.transcript.map((seg) =>
            seg.speakerLabel === fromSpeakerLabel ||
            seg.speakerName === fromSpeakerLabel
              ? { ...seg, speakerName: trimmed }
              : seg,
          ),
        };
      }),
    );
    prependActivity(
      settings.fullName,
      "NK",
      "bg-orange-500",
      `mengganti label ${fromSpeakerLabel} menjadi ${trimmed}`,
      "Speaker Labels",
    );
  };

  const sendMeetingToIntegrations = (meetingId: string) => {
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId ? { ...m, syncBadge: "Synced" } : m,
      ),
    );
    setTodos((prev) =>
      prev.map((t) =>
        t.meetingId === meetingId
          ? { ...t, syncStatus: "Synced", syncTarget: t.syncTarget ?? "Notion" }
          : t,
      ),
    );
    prependActivity(
      "Minutly AI (n8n)",
      "AI",
      "bg-violet-600",
      "mendistribusikan notulen & Action Items melalui WF-2",
      "Notion & Slack",
    );
  };

  const createTodo = (payload: CreateTodoPayload) => {
    const meeting = meetings.find((m) => m.id === payload.meetingId);
    const member =
      teamMembers.find((tm) => tm.id === payload.assigneeId) ?? teamMembers[0];

    const newItem: ActionItem = {
      id: `td-${Date.now().toString().slice(-4)}`,
      meetingId: payload.meetingId,
      meetingTitle: meeting?.title ?? "Tugas Manual Workspace",
      timestampSec: 0,
      title: payload.title.trim(),
      description: payload.description.trim(),
      categoryTag: payload.categoryTag || "Umum",
      assigneeId: member.id,
      assigneeName: member.name,
      assigneeInitials: member.initials,
      assigneeColor: member.avatarBg,
      dueDate: payload.dueDate,
      dueShortLabel: formatDueShort(payload.dueDate),
      isOverdue: false,
      priority: payload.priority,
      status: payload.status,
      syncStatus: "Manual",
      isMine: member.id === teamMembers[0]?.id,
    };
    setTodos((prev) => [newItem, ...prev]);
    prependActivity(
      settings.fullName,
      "NK",
      "bg-orange-500",
      `menambahkan Action Item "${newItem.title}"`,
      newItem.status,
    );
  };

  const updateTodoStatus = (todoId: string, status: TodoStatus) => {
    setTodos((prev) =>
      prev.map((item) =>
        item.id === todoId
          ? {
              ...item,
              status,
              isOverdue: status === "Done" ? false : item.isOverdue,
            }
          : item,
      ),
    );
  };

  const bulkMarkTodosDone = (todoIds: readonly string[]) => {
    const idSet = new Set(todoIds);
    setTodos((prev) =>
      prev.map((item) =>
        idSet.has(item.id)
          ? { ...item, status: "Done", isOverdue: false }
          : item,
      ),
    );
    prependActivity(
      settings.fullName,
      "NK",
      "bg-orange-500",
      `menandai ${todoIds.length} Action Items selesai sekaligus`,
      "Bulk Action",
    );
  };

  const bulkAssignTodos = (todoIds: readonly string[], assigneeId: string) => {
    const member = teamMembers.find((tm) => tm.id === assigneeId);
    if (!member) return;
    const idSet = new Set(todoIds);
    setTodos((prev) =>
      prev.map((item) =>
        idSet.has(item.id)
          ? {
              ...item,
              assigneeId: member.id,
              assigneeName: member.name,
              assigneeInitials: member.initials,
              assigneeColor: member.avatarBg,
              isMine: member.id === "tm-01",
            }
          : item,
      ),
    );
  };

  const bulkSyncTodos = (todoIds: readonly string[]) => {
    const idSet = new Set(todoIds);
    setTodos((prev) =>
      prev.map((item) =>
        idSet.has(item.id)
          ? {
              ...item,
              syncStatus: "Synced",
              syncTarget: item.syncTarget ?? "Notion",
            }
          : item,
      ),
    );
    prependActivity(
      "Minutly AI (n8n)",
      "AI",
      "bg-violet-600",
      `mendorong ${todoIds.length} Action Items ke integrasi eksternal`,
      "WF-2",
    );
  };

  const createTemplate = (
    template: Omit<MeetingTemplate, "id" | "category" | "usageCount">,
  ) => {
    const created: MeetingTemplate = {
      ...template,
      id: `tpl-${Date.now().toString().slice(-4)}`,
      category: "Custom Workspace",
      usageCount: 0,
    };
    setTemplates((prev) => [created, ...prev]);
  };

  const toggleIntegrationConnection = (
    integrationId: string,
    targetLabel?: string,
  ) => {
    setIntegrations((prev) =>
      prev.map((item) => {
        if (item.id !== integrationId) return item;
        const nextConnected = !item.isConnected;
        return {
          ...item,
          isConnected: nextConnected,
          targetLabel: nextConnected
            ? targetLabel?.trim() || "Terkoneksi via OAuth Workspace"
            : "Belum terhubung",
          lastSyncAt: nextConnected ? "Baru saja" : "-",
          autoSync: nextConnected ? item.autoSync : false,
        };
      }),
    );
  };

  const toggleIntegrationAutoSync = (integrationId: string) => {
    setIntegrations((prev) =>
      prev.map((item) =>
        item.id === integrationId && item.isConnected
          ? { ...item, autoSync: !item.autoSync }
          : item,
      ),
    );
  };

  const inviteTeamMember = (
    name: string,
    email: string,
    title: string,
    role: TeamMemberRole,
  ) => {
    const initials = name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");
    const newMember: TeamMember = {
      id: `tm-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      email: email.trim(),
      title: title.trim() || "Team Member",
      initials: initials || "TM",
      avatarBg: "bg-indigo-500",
      role,
      presence: "Online",
      openTodos: 0,
      completedTodos: 0,
    };
    setTeamMembers((prev) => [...prev, newMember]);
    prependActivity(
      settings.fullName,
      "NK",
      "bg-orange-500",
      `mengundang ${newMember.name} sebagai ${role}`,
      "Tim",
    );
  };

  const updateMemberRole = (memberId: string, role: TeamMemberRole) => {
    setTeamMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, role } : m)),
    );
  };

  const removeTeamMember = (memberId: string) => {
    setTeamMembers((prev) =>
      prev.filter((m) => !(m.id === memberId && m.role !== "Owner")),
    );
  };

  const changeWorkspacePlan = (planId: WorkspacePlanOption["id"]) => {
    setActivePlanId(planId);
  };

  const updateWorkspaceSettings = (next: Partial<WorkspaceSettings>) => {
    setSettings((prev) => ({ ...prev, ...next }));
  };

  return (
    <UserWorkspaceContext.Provider
      value={{
        meetings,
        todos,
        templates,
        integrations,
        teamMembers,
        activities,
        settings,
        activePlan,
        quotaUsedMinutes,
        quotaLimitMinutes: activePlan.monthlyMinutes,
        globalSearch,
        isNewMeetingModalOpen,
        setGlobalSearch,
        openNewMeetingModal: () => setIsNewMeetingModalOpen(true),
        closeNewMeetingModal: () => setIsNewMeetingModalOpen(false),
        createMeeting,
        retryFailedMeeting,
        updateMeetingSummary,
        bulkRenameSpeaker,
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
        updateWorkspaceSettings,
      }}
    >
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
