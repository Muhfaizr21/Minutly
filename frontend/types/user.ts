export type UserMenuKey =
  | "dashboard"
  | "meetings"
  | "todos"
  | "calendar"
  | "templates"
  | "integrations"
  | "team"
  | "billing"
  | "settings";

export type UserIconName =
  | "dashboard"
  | "meetings"
  | "todos"
  | "calendar"
  | "templates"
  | "integrations"
  | "team"
  | "billing"
  | "settings";

export interface UserNavItem {
  readonly key: UserMenuKey;
  readonly label: string;
  readonly href: string;
  readonly icon: UserIconName;
  readonly badge?: string;
}

export type MeetingFolder =
  | "Produk & Sprint"
  | "Klien Enterprise"
  | "Engineering & AI"
  | "Operasional & HR";

export type MeetingStatus = "Completed" | "Processing" | "Queued" | "Failed";
export type MeetingLanguage = "ID" | "EN" | "Auto";

export interface TranscriptSegment {
  readonly id: string;
  readonly speakerLabel: string;
  readonly speakerName: string;
  readonly startSec: number;
  readonly endSec: number;
  readonly text: string;
}

export interface MeetingItem {
  readonly id: string;
  readonly title: string;
  readonly folder: MeetingFolder;
  readonly tag: "Product" | "Client" | "Engineering" | "Marketing" | "HR";
  readonly dateLabel: string;
  readonly durationMinutes: number;
  readonly durationSec: number;
  readonly language: MeetingLanguage;
  readonly templateName: string;
  readonly status: MeetingStatus;
  readonly summaryMd: string;
  readonly decisions: readonly string[];
  readonly blockers: readonly string[];
  readonly participants: readonly string[];
  readonly transcript: readonly TranscriptSegment[];
  readonly syncBadge: "Synced" | "Pending" | "Draft";
  readonly errorMessage?: string;
}

export interface MeetingComment {
  readonly id: string;
  readonly meetingId: string;
  readonly authorName: string;
  readonly authorInitials: string;
  readonly authorBg: string;
  readonly timestampSec?: number;
  readonly text: string;
  readonly createdAtLabel: string;
}

export interface ShareLinkConfig {
  readonly enabled: boolean;
  readonly expiryLabel: "7 Hari" | "30 Hari" | "Tanpa Batas";
  readonly showTranscript: boolean;
  readonly pinCode: string;
}

export interface CalendarEventItem {
  readonly id: string;
  readonly title: string;
  readonly dateLabel: string;
  readonly timeRange: string;
  readonly platform: "Google Meet" | "Zoom" | "Microsoft Teams";
  readonly calendarSource: "Google Calendar" | "Outlook";
  readonly meetingUrl: string;
  readonly templateName: string;
  readonly autoJoin: boolean;
  readonly participantsCount: number;
}

export interface UserSyncLogEntry {
  readonly id: string;
  readonly meetingTitle: string;
  readonly workflow: "WF-2 Distribusi" | "WF-3 Reminder";
  readonly provider: string;
  readonly status: "Sukses" | "Menunggu" | "Gagal";
  readonly detail: string;
  readonly timestampLabel: string;
}

export type TodoStatus = "To Do" | "In Progress" | "Review" | "Done";
export type TodoPriority = "High" | "Medium" | "Low";
export type SyncStatus = "Synced" | "Pending" | "Manual";

export interface ActionItem {
  readonly id: string;
  readonly meetingId: string;
  readonly meetingTitle: string;
  readonly timestampSec: number;
  readonly title: string;
  readonly description: string;
  readonly categoryTag: string;
  readonly assigneeId: string;
  readonly assigneeName: string;
  readonly assigneeInitials: string;
  readonly assigneeColor: string;
  readonly dueDate: string;
  readonly dueShortLabel: string;
  readonly isOverdue: boolean;
  readonly priority: TodoPriority;
  readonly status: TodoStatus;
  readonly syncStatus: SyncStatus;
  readonly syncTarget?: string;
  readonly isMine: boolean;
}

export interface MeetingOverviewPoint {
  readonly date: string;
  readonly completed: number;
  readonly inProgress: number;
  readonly todo: number;
}

export interface TaskStatusDistribution {
  readonly name: string;
  readonly value: number;
  readonly percent: number;
  readonly color: string;
}

export interface MeetingTemplate {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: "Preset Global" | "Custom Workspace";
  readonly sections: readonly string[];
  readonly aiInstruction: string;
  readonly usageCount: number;
}

export interface WorkspaceIntegration {
  readonly id: string;
  readonly provider:
    | "Notion"
    | "Google Docs & Drive"
    | "Slack"
    | "Discord"
    | "Trello"
    | "Linear"
    | "WhatsApp"
    | "Email";
  readonly category: "Dokumentasi" | "Notifikasi" | "Project Board";
  readonly description: string;
  readonly isConnected: boolean;
  readonly autoSync: boolean;
  readonly targetLabel: string;
  readonly lastSyncAt: string;
}

export type TeamMemberRole = "Owner" | "Admin" | "Member";
export type TeamPresenceStatus = "Online" | "In Meeting" | "Offline";

export interface TeamMember {
  readonly id: string;
  readonly name: string;
  readonly title: string;
  readonly email: string;
  readonly initials: string;
  readonly avatarBg: string;
  readonly role: TeamMemberRole;
  readonly presence: TeamPresenceStatus;
  readonly openTodos: number;
  readonly completedTodos: number;
}

export interface UserActivityItem {
  readonly id: string;
  readonly actorName: string;
  readonly actorInitials: string;
  readonly actorBg: string;
  readonly actionText: string;
  readonly targetLabel: string;
  readonly timeAgo: string;
}

export interface InvoiceItem {
  readonly id: string;
  readonly date: string;
  readonly planName: string;
  readonly amountIdr: string;
  readonly channel: string;
  readonly status: "Paid" | "Pending";
}

export interface WorkspacePlanOption {
  readonly id: "free" | "pro" | "team";
  readonly name: string;
  readonly priceLabel: string;
  readonly monthlyMinutes: number;
  readonly maxFileMinutes: number;
  readonly retentionDays: number;
  readonly features: readonly string[];
}

export interface WorkspaceSettings {
  readonly fullName: string;
  readonly jobTitle: string;
  readonly email: string;
  readonly workspaceName: string;
  readonly defaultLanguage: MeetingLanguage;
  readonly timezone: "WIB (Asia/Jakarta)" | "WITA (Asia/Makassar)" | "WIT (Asia/Jayapura)" | "UTC";
  readonly dailyReminderEnabled: boolean;
  readonly reminderTime: string;
  readonly autoSyncOnComplete: boolean;
}
