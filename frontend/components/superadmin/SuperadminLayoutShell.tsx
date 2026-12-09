"use client";

import React, { useState } from "react";
import { SuperadminSidebar } from "@/components/superadmin/SuperadminSidebar";
import { SuperadminTopbar } from "@/components/superadmin/SuperadminTopbar";

export function SuperadminLayoutShell({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] text-gray-900 flex font-sans">
      <SuperadminSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <SuperadminTopbar onOpenMobileSidebar={() => setMobileOpen(true)} />

        <main className="flex-1">{children}</main>

        <footer className="border-t border-gray-200 bg-white px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <span>2026 © Minutly Indonesia</span>
          <span>
            Dibangun dengan{" "}
            <span className="text-[#F26522] font-semibold">
              Next.js · Golang MVC · n8n
            </span>
          </span>
        </footer>
      </div>
    </div>
  );
}
