"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  CheckSquare,
  CreditCard,
  Crown,
  FileAudio,
  Home,
  LayoutTemplate,
  Link2,
  Plus,
  Settings,
  Users,
  X,
} from "lucide-react";
import { MinutlyLogo } from "@/components/ui/MinutlyLogo";
import { USER_NAV_ITEMS } from "@/lib/user-data";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import type { UserIconName } from "@/types/user";

interface UserSidebarProps {
  readonly mobileOpen: boolean;
  readonly onCloseMobile: () => void;
}

function SidebarIcon({
  name,
  isActive,
}: {
  readonly name: UserIconName;
  readonly isActive: boolean;
}) {
  const cls = isActive ? "text-[#F26522]" : "text-gray-400";
  switch (name) {
    case "dashboard":
      return <Home size={17} className={cls} />;
    case "meetings":
      return <FileAudio size={17} className={cls} />;
    case "todos":
      return <CheckSquare size={17} className={cls} />;
    case "calendar":
      return <Calendar size={17} className={cls} />;
    case "templates":
      return <LayoutTemplate size={17} className={cls} />;
    case "integrations":
      return <Link2 size={17} className={cls} />;
    case "team":
      return <Users size={17} className={cls} />;
    case "billing":
      return <CreditCard size={17} className={cls} />;
    case "settings":
      return <Settings size={17} className={cls} />;
  }
}

export function UserSidebar({
  mobileOpen,
  onCloseMobile,
}: UserSidebarProps) {
  const pathname = usePathname();
  const {
    todos,
    activePlan,
    quotaUsedMinutes,
    quotaLimitMinutes,
    openNewMeetingModal,
    settings,
  } = useUserWorkspace();

  const openTodosCount = todos.filter((t) => t.status !== "Done").length;
  const quotaPct = Math.min(
    100,
    Math.round((quotaUsedMinutes / Math.max(1, quotaLimitMinutes)) * 100),
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5 border-r border-orange-100/80 select-none">
      <div>
        <div className="flex items-center justify-between px-1.5">
          <Link href="/dashboard" className="flex items-center gap-2">
            <MinutlyLogo tone="primary" size="sm" />
          </Link>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup navigasi"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-orange-50 hover:text-gray-700 lg:hidden cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-2 px-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {settings.workspaceName}
          </span>
        </div>

        {/* Tombol Utama sesuai PRD: + New Meeting */}
        <button
          type="button"
          onClick={() => {
            openNewMeetingModal();
            onCloseMobile();
          }}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F26522] to-[#FF7F3F] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-500/20 hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
        >
          <Plus size={17} strokeWidth={2.5} />
          <span>New Meeting</span>
        </button>

        {/* Menu Navigasi Role User */}
        <nav aria-label="Navigasi Workspace" className="mt-5 space-y-1">
          {USER_NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onCloseMobile}
                className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] transition-colors ${
                  isActive
                    ? "bg-[#FFF3EC] font-semibold text-[#F26522]"
                    : "font-medium text-gray-600 hover:bg-orange-50/50 hover:text-gray-900"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <SidebarIcon name={item.icon} isActive={isActive} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.key === "todos" ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? "bg-[#F26522] text-white"
                        : "bg-orange-100 text-[#F26522]"
                    }`}
                  >
                    {openTodosCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Kartu Promo & Kuota bergaya template Task Pulse */}
      <div className="mt-6 rounded-2xl border border-amber-200/70 bg-gradient-to-br from-[#FFF9EC] via-[#FFF4E2] to-[#FFECD6] p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400/20 text-amber-600">
            <Crown size={17} />
          </span>
          <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#F26522] border border-orange-200/60">
            {activePlan.name}
          </span>
        </div>

        <h3 className="mt-3 text-sm font-bold text-gray-900">
          {activePlan.id === "team" ? "Kuota Tim Aktif" : "Tingkatkan Paket"}
        </h3>
        <p className="mt-1 text-[11px] leading-relaxed text-gray-600">
          Terpakai{" "}
          <span className="font-semibold text-gray-900">
            {quotaUsedMinutes} / {quotaLimitMinutes} mnt
          </span>{" "}
          bulan ini ({quotaPct}%).
        </p>

        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/80">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#F26522] to-amber-500 transition-all duration-300"
            style={{ width: `${quotaPct}%` }}
          />
        </div>

        <Link
          href="/dashboard/billing"
          onClick={onCloseMobile}
          className="mt-3.5 block w-full rounded-xl bg-[#F26522] py-2 text-center text-xs font-semibold text-white shadow-xs hover:bg-[#DD5718] transition-colors"
        >
          {activePlan.id === "team" ? "Kelola Kuota" : "Upgrade Sekarang"}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-gray-900/40 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
