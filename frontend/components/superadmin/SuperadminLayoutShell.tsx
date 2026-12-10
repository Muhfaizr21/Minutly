"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearAuthSession,
  fetchAuthMe,
  getAuthToken,
} from "@/lib/api-client";
import {
  fetchSuperadminSummary,
  type SuperadminSummaryData,
} from "@/lib/superadmin-api";
import { SuperadminSidebar } from "@/components/superadmin/SuperadminSidebar";
import { SuperadminTopbar } from "@/components/superadmin/SuperadminTopbar";

export function SuperadminLayoutShell({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authStatus, setAuthStatus] = useState<"checking" | "authorized">(
    "checking",
  );
  const [summary, setSummary] = useState<SuperadminSummaryData | null>(null);

  useEffect(() => {
    let active = true;
    const token = getAuthToken();
    if (!token) {
      router.replace("/login");
      return () => {
        active = false;
      };
    }

    fetchAuthMe(token)
      .then((res) => {
        if (!active) return;
        if (!res.success || !res.data) {
          clearAuthSession();
          router.replace("/login");
          return;
        }
        if (res.data.user.role !== "superadmin") {
          router.replace("/dashboard");
          return;
        }
        setAuthStatus("authorized");
        return fetchSuperadminSummary();
      })
      .then((sumRes) => {
        if (!active || !sumRes || !sumRes.success || !sumRes.data) return;
        setSummary(sumRes.data);
      })
      .catch(() => {
        if (!active) return;
        clearAuthSession();
        router.replace("/login");
      });

    return () => {
      active = false;
    };
  }, [router]);

  if (authStatus === "checking") {
    return (
      <div className="min-h-screen w-full bg-[#F7F8FA] flex items-center justify-center p-6">
        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-4 text-xs font-semibold text-gray-600 shadow-xs">
          Memverifikasi sesi Superadmin...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] text-gray-900 flex font-sans">
      <Suspense
        fallback={
          <aside className="hidden lg:block w-[258px] shrink-0 bg-white border-r border-gray-200" />
        }
      >
        <SuperadminSidebar
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          failedJobsCount={summary?.failedJobsCount ?? 0}
          openTicketsCount={summary?.openTicketsCount ?? 0}
        />
      </Suspense>

      <div className="flex-1 min-w-0 flex flex-col">
        <SuperadminTopbar
          onOpenMobileSidebar={() => setMobileOpen(true)}
          adminInitials={summary?.adminInitials ?? "SA"}
          adminName={summary?.adminName ?? "Superadmin Minutly"}
          maintenanceMode={summary?.maintenanceMode ?? false}
          failedJobsCount={summary?.failedJobsCount ?? 0}
        />

        <main className="flex-1">{children}</main>

        <footer className="border-t border-gray-200 bg-white px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <span>2026 © Minutly Indonesia · Console Superadmin</span>
          <span>
            Dibangun dengan{" "}
            <span className="text-[#F26522] font-semibold">
              Next.js · Golang MVC · PostgreSQL
            </span>
          </span>
        </footer>
      </div>
    </div>
  );
}
