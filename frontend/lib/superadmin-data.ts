import type { SuperadminNavGroup } from "@/types/superadmin";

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
