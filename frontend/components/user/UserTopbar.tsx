"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  ChevronDown,
  Menu,
  Mic,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";

interface UserTopbarProps {
  readonly onOpenMobileSidebar: () => void;
}

export function UserTopbar({ onOpenMobileSidebar }: UserTopbarProps) {
  const {
    globalSearch,
    setGlobalSearch,
    todos,
    meetings,
    settings,
    openNewMeetingModal,
  } = useUserWorkspace();
  const [notifOpen, setNotifOpen] = useState(false);

  const overdueTodos = todos.filter((t) => t.isOverdue && t.status !== "Done");
  const processingMeetings = meetings.filter(
    (m) => m.status === "Processing" || m.status === "Queued",
  );
  const badgeCount = overdueTodos.length + processingMeetings.length;

  const initials = settings.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-orange-100/70 bg-white/95 backdrop-blur px-4 sm:px-6">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Buka menu navigasi"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200/80 text-gray-600 hover:bg-orange-50 lg:hidden cursor-pointer"
        >
          <Menu size={18} />
        </button>

        <div className="relative w-full max-w-[360px]">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Cari rapat, action items, atau PIC..."
            aria-label="Pencarian cepat workspace"
            className="h-10 w-full rounded-xl border border-gray-200/80 bg-[#F8F9FB] pl-9 pr-4 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#F26522] focus:bg-white focus:outline-none transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={openNewMeetingModal}
          className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-[#FFF5EE] px-3 py-2 text-xs font-semibold text-[#F26522] hover:bg-orange-100/70 transition-colors cursor-pointer"
        >
          <Mic size={14} />
          <span>Rekam Cepat</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifikasi pengingat dan pipeline"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200/80 bg-white text-gray-600 hover:bg-orange-50 transition-colors cursor-pointer"
          >
            <Bell size={16} />
            {badgeCount > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F26522] px-1 text-[10px] font-bold text-white">
                {badgeCount}
              </span>
            ) : null}
          </button>

          {notifOpen ? (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-gray-200 bg-white p-4 shadow-xl z-40">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                <h4 className="text-xs font-bold text-gray-900">
                  Notifikasi &amp; Pengingat n8n
                </h4>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#F26522]">
                  <Sparkles size={11} /> WF-3 Aktif
                </span>
              </div>
              <div className="mt-3 space-y-2.5 max-h-60 overflow-y-auto">
                {overdueTodos.map((item) => (
                  <Link
                    key={item.id}
                    href="/dashboard/todos"
                    onClick={() => setNotifOpen(false)}
                    className="block rounded-xl bg-rose-50/70 p-2.5 text-xs hover:bg-rose-50 transition-colors"
                  >
                    <p className="font-semibold text-rose-900 truncate">
                      Overdue: {item.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-rose-700">
                      PIC: {item.assigneeName} · Tenggat {item.dueShortLabel}
                    </p>
                  </Link>
                ))}
                {processingMeetings.map((mtg) => (
                  <Link
                    key={mtg.id}
                    href={`/dashboard/meetings/${mtg.id}`}
                    onClick={() => setNotifOpen(false)}
                    className="block rounded-xl bg-orange-50/70 p-2.5 text-xs hover:bg-orange-50 transition-colors"
                  >
                    <p className="font-semibold text-gray-900 truncate">
                      {mtg.status}: {mtg.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-gray-600">
                      Workflow WF-1 sedang mengekstrak notulen.
                    </p>
                  </Link>
                ))}
                {badgeCount === 0 ? (
                  <p className="py-4 text-center text-xs text-gray-500">
                    Semua tugas dan pipeline rapat dalam kondisi terkendali.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <Link
          href="/superadmin"
          title="Pindah ke Console Superadmin"
          className="hidden xl:inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-[11px] font-semibold text-gray-600 hover:bg-gray-100"
        >
          <ShieldCheck size={13} className="text-gray-500" />
          <span>Superadmin</span>
        </Link>

        <Link
          href="/dashboard/settings"
          className="flex items-center gap-2.5 rounded-xl border border-transparent py-1 pl-1 pr-2 hover:border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#F26522] to-amber-500 text-xs font-bold text-white shadow-xs">
            {initials || "NK"}
          </span>
          <div className="hidden sm:block text-left leading-tight">
            <p className="text-xs font-bold text-gray-900">
              {settings.fullName}
            </p>
            <p className="text-[11px] text-gray-500">{settings.jobTitle}</p>
          </div>
          <ChevronDown
            size={14}
            className="hidden sm:block text-gray-400"
          />
        </Link>
      </div>
    </header>
  );
}
