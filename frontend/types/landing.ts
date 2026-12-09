export type HeroPhaseKey = "intro" | "transcribe" | "extract" | "distribute";

export type MeshVariant = "pink" | "blue" | "orange" | "purple" | "emerald";

export interface NavMenuItem {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly href: string;
  readonly badge?: string;
  readonly iconName:
    | "mic"
    | "checkSquare"
    | "workflow"
    | "fileText"
    | "shield"
    | "layers"
    | "sparkles"
    | "creditCard"
    | "bookOpen";
}

export interface NavDropdownConfig {
  readonly id: string;
  readonly triggerLabel: string;
  readonly mainItems: readonly NavMenuItem[];
  readonly resourceItems: readonly NavMenuItem[];
}

export interface HeroQuickPrompt {
  readonly key: Exclude<HeroPhaseKey, "intro">;
  readonly label: string;
  readonly prompt: string;
  readonly borderColor: string;
  readonly glowColor: string;
  readonly glowStrongColor: string;
  readonly tilt: {
    readonly rotateX: number;
    readonly rotateY: number;
  };
}

export interface TrustedTeamLogo {
  readonly id: string;
  readonly name: string;
  readonly tagline: string;
}

export interface SpeakerTranscriptItem {
  readonly id: string;
  readonly speakerLabel: string;
  readonly speakerName: string;
  readonly role: string;
  readonly source: "zoom" | "audio" | "transcript";
  readonly summary: string;
  readonly duration: string;
  readonly tasksCount: number;
  readonly timestamp: string;
  readonly avatarColor: string;
}

export interface DistributionPreviewItem {
  readonly id: string;
  readonly channel: string;
  readonly target: string;
  readonly badges: readonly string[];
  readonly totalTasks: string;
  readonly messagePreview: string;
  readonly highlightTarget: string;
  readonly accentColor: string;
}

export interface MeetingAnalyticsRow {
  readonly id: string;
  readonly initial: string;
  readonly title: string;
  readonly division: "Product" | "Engineering" | "Sales";
  readonly date: string;
  readonly noteHighlight: string;
  readonly duration: string;
  readonly actionItems: string;
  readonly completionRate: string;
  readonly isExternal?: boolean;
}

export interface TopTemplateItem {
  readonly rank: number;
  readonly completions: string;
  readonly metricUnit: string;
  readonly triggerTag: string;
  readonly outcomeTag: string;
  readonly templateName: string;
  readonly sampleMeeting: string;
  readonly avatarInitials: string;
  readonly accentBg: string;
}

export interface TestimonialItem {
  readonly id: string;
  readonly companyName: string;
  readonly quote: string;
  readonly authorName: string;
  readonly authorTitle: string;
  readonly authorInitials: string;
  readonly meshVariant: MeshVariant;
}

export interface FloatingWorkspaceBadge {
  readonly id: string;
  readonly label: string;
  readonly roleTag: string;
  readonly initials: string;
  readonly avatarBg: string;
  readonly position: {
    readonly top: string;
    readonly left?: string;
    readonly right?: string;
  };
  readonly parallaxFactor: number;
  readonly visibility: "all" | "md" | "xl";
}

export interface CustomerStoryItem {
  readonly id: string;
  readonly companyName: string;
  readonly meshVariant: MeshVariant;
  readonly title: string;
  readonly description: string;
  readonly statBadge: string;
  readonly href: string;
}

export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answerParagraphs: readonly string[];
  readonly bullets?: readonly {
    readonly lead: string;
    readonly text: string;
  }[];
}

export interface FooterColumn {
  readonly id: string;
  readonly title: string;
  readonly links: readonly {
    readonly label: string;
    readonly href: string;
    readonly badge?: string;
  }[];
}
