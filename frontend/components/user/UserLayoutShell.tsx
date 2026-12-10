"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Eye,
  LogOut,
  Megaphone,
  ShieldBan,
  Wrench,
  X,
} from "lucide-react";
import {
  clearAuthSession,
  clearImpersonationToken,
  fetchAuthMe,
  getAuthToken,
  getImpersonationToken,
} from "@/lib/api-client";
import {
  UserWorkspaceProvider,
  useUserWorkspace,
} from "@/hooks/useUserWorkspace";
import { UserSidebar } from "@/components/user/UserSidebar";
import { UserTopbar } from "@/components/user/UserTopbar";
import { NewMeetingModal } from "@/components/user/NewMeetingModal";

function WorkspaceGlobalBanners() {
  const router = useRouter();
  const {
    currentUser,
    announcements,
    systemPolicy,
    errorBanner,
    clearErrorBanner,
  } = useUserWorkspace();

  const handleEndImpersonation = () => {
    clearImpersonationToken();
    router.replace("/superadmin/support");
  };

  return (
    <div className="space-y-2.5 mb-4">
      {currentUser?.impersonating ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-950">
          <span className="inline-flex items-center gap-2">
            <Eye size={15} className="text-amber-700" />
            Mode Impersonasi Read-Only Superadmin (15 Menit) — Anda dapat melihat workspace ini tanpa hak ubah data.
          </span>
          <button
            type="button"
            onClick={handleEndImpersonation}
            className="rounded-lg border border-amber-300 bg-white px-3 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
          >
            Akhiri Inspeksi &amp; Kembali ke Superadmin
          </button>
        </div>
      ) : null}

      {systemPolicy.maintenanceMode ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800">
          <Wrench size={15} className="shrink-0" />
          <span>
            Mode Pemeliharaan Sistem sedang aktif oleh Superadmin. Pembuatan atau pengubahan data ditunda sementara.
          </span>
        </div>
      ) : null}

      {announcements.map((ann) => (
        <div
          key={ann.id}
          className="flex items-start gap-2.5 rounded-xl border border-orange-200 bg-orange-50/80 px-4 py-2.5 text-xs text-gray-800"
        >
          <Megaphone size={15} className="mt-0.5 shrink-0 text-[#F26522]" />
          <div>
            <span className="font-bold text-gray-900">
              [{ann.alertType}] {ann.title}:
            </span>{" "}
            <span>{ann.message}</span>
          </div>
        </div>
      ))}

      {errorBanner ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          <span className="inline-flex items-center gap-2">
            <AlertTriangle size={14} /> {errorBanner}
          </span>
          <button
            type="button"
            onClick={clearErrorBanner}
            aria-label="Tutup pesan error"
            className="text-rose-500 hover:text-rose-800 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function SuspendedGate({ children }: { readonly children: React.ReactNode }) {
  const router = useRouter();
  const { isLoading, isSuspended } = useUserWorkspace();

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-gray-200/70 bg-white p-8 text-xs text-gray-500">
        Memuat data workspace dari PostgreSQL...
      </div>
    );
  }

  if (isSuspended) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <ShieldBan size={22} />
        </span>
        <h2 className="mt-3 text-base font-bold text-gray-900">
          Workspace Ditangguhkan
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
          Akses workspace Anda sedang ditangguhkan sementara oleh Superadmin Minutly. Silakan hubungi tim dukungan atau keluar sesi.
        </p>
        <button
          type="button"
          onClick={() => {
            clearAuthSession();
            router.replace("/login");
          }}
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
        >
          <LogOut size={14} /> Keluar Akun
        </button>
      </div>
    );
  }

  return (
    <>
      <WorkspaceGlobalBanners />
      {children}
    </>
  );
}

export function UserLayoutShell({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authStatus, setAuthStatus] = useState<"checking" | "authorized">(
    "checking",
  );

  useEffect(() => {
    let active = true;
    const impToken = getImpersonationToken();
    const userToken = getAuthToken();
    const effectiveToken = impToken ?? userToken;

    if (!effectiveToken) {
      router.replace("/login");
      return () => {
        active = false;
      };
    }

    fetchAuthMe(effectiveToken)
      .then((res) => {
        if (!active) return;
        if (!res.success || !res.data) {
          if (impToken) {
            clearImpersonationToken();
          } else {
            clearAuthSession();
          }
          router.replace("/login");
          return;
        }
        // Strict space isolation: Superadmin without impersonation stays in /superadmin
        if (
          res.data.user.role === "superadmin" &&
          !res.data.impersonating
        ) {
          router.replace("/superadmin");
          return;
        }
        setAuthStatus("authorized");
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
      <div className="min-h-screen w-full bg-[#F9FAFB] flex items-center justify-center p-6">
        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-4 text-xs font-semibold text-gray-600 shadow-xs">
          Memverifikasi sesi Workspace...
        </div>
      </div>
    );
  }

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
              <SuspendedGate>{children}</SuspendedGate>
            </Suspense>
          </main>

          <footer className="border-t border-gray-200/80 bg-white px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
            <span>2026 © Minutly Workspace</span>
            <span>
              Mesin Asinkron:{" "}
              <span className="font-semibold text-[#F26522]">
                Next.js · Golang MVC · PostgreSQL
              </span>
            </span>
          </footer>
        </div>

        <NewMeetingModal />
      </div>
    </UserWorkspaceProvider>
  );
}
