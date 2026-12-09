"use client";

import React, { Suspense, useState } from "react";
import { UserWorkspaceProvider } from "@/hooks/useUserWorkspace";
import { UserSidebar } from "@/components/user/UserSidebar";
import { UserTopbar } from "@/components/user/UserTopbar";
import { NewMeetingModal } from "@/components/user/NewMeetingModal";

export function UserLayoutShell({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <UserWorkspaceProvider>
      <div className="min-h-screen w-full bg-[#F9FAFB] text-gray-900 flex font-sans">
        <Suspense
          fallback={
            <aside className="hidden lg:block w-[256px] shrink-0 bg-white border-r border-orange-100/80" />
          }
        >
          <UserSidebar
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
          />
        </Suspense>

        <div className="flex-1 min-w-0 flex flex-col">
          <UserTopbar onOpenMobileSidebar={() => setMobileOpen(true)} />

          <main className="flex-1 p-4 sm:p-6">
            <Suspense
              fallback={
                <div className="rounded-2xl border border-gray-200/70 bg-white p-8 text-xs text-gray-500">
                  Memuat workspace...
                </div>
              }
            >
              {children}
            </Suspense>
          </main>

          <footer className="border-t border-gray-200/80 bg-white px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
            <span>2026 © Minutly Workspace</span>
            <span>
              Pipeline Asinkron:{" "}
              <span className="font-semibold text-[#F26522]">
                Cloudflare R2 · Golang MVC · n8n WF-1..WF-4
              </span>
            </span>
          </footer>
        </div>

        <NewMeetingModal />
      </div>
    </UserWorkspaceProvider>
  );
}
