import type { Metadata } from "next";
import { UserLayoutShell } from "@/components/user/UserLayoutShell";

export const metadata: Metadata = {
  title: "Workspace User — Minutly",
  description:
    "Kelola rekaman rapat, notulen terstruktur AI, papan To-Do / Action Items, integrasi n8n, dan kuota tim.",
};

export default function DashboardLayout({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return <UserLayoutShell>{children}</UserLayoutShell>;
}
