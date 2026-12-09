import React from "react";
import type { Metadata } from "next";
import { SuperadminLayoutShell } from "@/components/superadmin/SuperadminLayoutShell";

export const metadata: Metadata = {
  title: "Superadmin Platform — Minutly",
  description:
    "Panel Superadmin Minutly untuk monitoring workspace, paket langganan, pipeline n8n, biaya AI, dan konfigurasi sistem.",
};

export default function SuperadminLayout({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return <SuperadminLayoutShell>{children}</SuperadminLayoutShell>;
}
