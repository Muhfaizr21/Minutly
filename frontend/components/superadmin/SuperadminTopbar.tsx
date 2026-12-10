"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  Bell,
  LayoutGrid,
  Mail,
  Maximize2,
  Menu,
  PanelLeft,
  Search,
  Settings,
} from "lucide-react";

interface SuperadminTopbarProps {
  readonly onOpenMobileSidebar: () => void;
  readonly adminInitials?: string;
  readonly adminName?: string;
  readonly maintenanceMode?: boolean;
  readonly failedJobsCount?: number;
}

export function SuperadminTopbar({
  onOpenMobileSidebar,
  adminInitials = "SA",
  adminName = "Superadmin Minutly",
  maintenanceMode = false,
  failedJobsCount = 0,
}: SuperadminTopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-2.5 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Buka atau tutup sidebar"
          className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 cursor-pointer"
        >
          <span className="lg:hidden">
            <Menu size={17} />
          </span>
          <span className="hidden lg:inline">
            <PanelLeft size={17} />
          </span>
        </button>

        <div className="relative w-full max-w-[270px]">
          <Search
            size={14}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Cari di Minutly..."
            className="h-8 w-full rounded-md border border-gray-200 bg-gray-50/80 pl-8 pr-16 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#F26522] focus:bg-white focus:outline-none transition-colors"
          />
          <kbd className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 rounded border border-gray-200 bg-white px-1.5 py-0.5 text-[9px] font-bold text-gray-400">
            CTRL + /
          </kbd>
        </div>

        <div className="hidden md:flex items-center gap-1">
          <Link
            href="/superadmin/pipeline"
            aria-label="Monitor Pipeline"
            className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
          >
            <LayoutGrid size={15} />
          </Link>
          <Link
            href="/superadmin/system-config"
            aria-label="Konfigurasi Sistem"
            className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
          >
            <Settings size={15} />
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <span
          className={`hidden xl:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold border mr-1 ${
            maintenanceMode
              ? "bg-amber-50 text-amber-700 border-amber-200"
              : "bg-emerald-50 text-emerald-700 border-emerald-200"
          }`}
        >
          <Activity size={12} />
          {maintenanceMode ? "Mode Pemeliharaan Aktif" : "Golang MVC · DB Aktif"}
        </span>

        <button
          type="button"
          onClick={() => {
            if (typeof document !== "undefined" && !document.fullscreenElement) {
              document.documentElement.requestFullscreen().catch(() => {});
            } else if (
              typeof document !== "undefined" &&
              document.fullscreenElement
            ) {
              document.exitFullscreen().catch(() => {});
            }
          }}
          aria-label="Layar Penuh"
          className="hidden sm:flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 cursor-pointer"
        >
          <Maximize2 size={15} />
        </button>

        <Link
          href="/superadmin/support"
          aria-label="Tiket Dukungan"
          className="hidden sm:flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
        >
          <Mail size={15} />
        </Link>

        <Link
          href="/superadmin/pipeline"
          aria-label="Notifikasi Pipeline"
          className="relative flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
        >
          <Bell size={15} />
          {failedJobsCount > 0 ? (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F26522]" />
          ) : null}
        </Link>

        <div className="ml-1 flex items-center gap-2" title={adminName}>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B4965] text-[11px] font-bold text-white ring-2 ring-orange-100">
            {adminInitials}
          </span>
        </div>
      </div>
    </header>
  );
}
