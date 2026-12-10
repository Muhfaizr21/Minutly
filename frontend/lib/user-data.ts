import type { MeetingFolder, UserNavItem } from "@/types/user";

export const MEETING_FOLDERS: readonly MeetingFolder[] = [
  "Produk & Sprint",
  "Klien Enterprise",
  "Engineering & AI",
  "Operasional & HR",
] as const;

export const USER_NAV_ITEMS: readonly UserNavItem[] = [
  { key: "dashboard", label: "Dashboard", href: "/dashboard", icon: "dashboard" },
  {
    key: "meetings",
    label: "Meetings",
    href: "/dashboard/meetings",
    icon: "meetings",
  },
  {
    key: "todos",
    label: "To-Do / Action Items",
    href: "/dashboard/todos",
    icon: "todos",
  },
  {
    key: "calendar",
    label: "Calendar & Auto-Join",
    href: "/dashboard/calendar",
    icon: "calendar",
  },
  {
    key: "templates",
    label: "Templates",
    href: "/dashboard/templates",
    icon: "templates",
  },
  {
    key: "integrations",
    label: "Integrations",
    href: "/dashboard/integrations",
    icon: "integrations",
  },
  {
    key: "team",
    label: "Team",
    href: "/dashboard/team",
    icon: "team",
  },
  {
    key: "billing",
    label: "Billing & Quota",
    href: "/dashboard/billing",
    icon: "billing",
  },
  {
    key: "settings",
    label: "Settings",
    href: "/dashboard/settings",
    icon: "settings",
  },
] as const;
