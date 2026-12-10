"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  ChevronRight,
  Clock,
  Coins,
  CreditCard,
  FileCode2,
  HardDrive,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Megaphone,
  PlugZap,
  ScrollText,
  Settings,
  ShieldAlert,
  UserCog,
  Wallet,
  Workflow,
  X,
} from "lucide-react";
import { clearAuthSession } from "@/lib/api-client";
import { SUPERADMIN_NAV_GROUPS } from "@/lib/superadmin-data";
import type { SuperadminIconName } from "@/types/superadmin";
import { MinutlyLogo } from "@/components/ui/MinutlyLogo";

interface SuperadminSidebarProps {
  readonly mobileOpen: boolean;
  readonly onCloseMobile: () => void;
  readonly failedJobsCount?: number;
  readonly openTicketsCount?: number;
}

function SidebarIcon({ name }: { readonly name: SuperadminIconName }) {
  const props = { size: 15, strokeWidth: 2 };
  switch (name) {
    case "layoutDashboard":
      return <LayoutDashboard {...props} />;
    case "building2":
      return <Building2 {...props} />;
    case "creditCard":
      return <CreditCard {...props} />;
    case "wallet":
      return <Wallet {...props} />;
    case "workflow":
      return <Workflow {...props} />;
    case "coins":
      return <Coins {...props} />;
    case "fileCode2":
      return <FileCode2 {...props} />;
    case "clock":
      return <Clock {...props} />;
    case "plugZap":
      return <PlugZap {...props} />;
    case "hardDrive":
      return <HardDrive {...props} />;
    case "megaphone":
      return <Megaphone {...props} />;
    case "settings":
      return <Settings {...props} />;
    case "lifeBuoy":
      return <LifeBuoy {...props} />;
    case "shieldAlert":
      return <ShieldAlert {...props} />;
    case "userCog":
      return <UserCog {...props} />;
    case "scrollText":
      return <ScrollText {...props} />;
  }
}

export function SuperadminSidebar({
  mobileOpen,
  onCloseMobile,
  failedJobsCount = 0,
  openTicketsCount = 0,
}: SuperadminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    clearAuthSession();
    onCloseMobile();
    router.replace("/login");
  };

  const sidebarBody = (
    <div className="flex h-full flex-col bg-white border-r border-gray-200 select-none">
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-gray-100">
        <Link href="/superadmin" className="flex items-center gap-2">
          <MinutlyLogo tone="primary" size="sm" />
          <span className="rounded bg-[#FFF3ED] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F26522] border border-orange-200">
            Superadmin
          </span>
        </Link>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup sidebar"
          className="lg:hidden rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Navigasi Superadmin"
        className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-5"
      >
        {SUPERADMIN_NAV_GROUPS.map((group) => (
          <div key={group.id} className="flex flex-col gap-1">
            <span className="px-2.5 pb-1 text-[10px] font-bold tracking-[0.08em] text-gray-400 uppercase">
              {group.title}
            </span>

            {group.items.map((item) => {
              const isActive =
                item.href === "/superadmin"
                  ? pathname === "/superadmin"
                  : pathname.startsWith(item.href);

              let dynamicBadge: string | undefined = item.badge;
              if (item.key === "pipeline" && failedJobsCount > 0) {
                dynamicBadge = `${failedJobsCount} Gagal`;
              }
              if (item.key === "support" && openTicketsCount > 0) {
                dynamicBadge = String(openTicketsCount);
              }

              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={onCloseMobile}
                  className={`group relative flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] transition-all ${
                    isActive
                      ? "bg-[#FFF3ED] font-semibold text-[#F26522]"
                      : "font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#F26522]"
                    />
                  ) : null}

                  <span className="flex items-center gap-2.5 min-w-0 pl-0.5">
                    <span
                      className={
                        isActive
                          ? "text-[#F26522]"
                          : "text-gray-400 group-hover:text-gray-600"
                      }
                    >
                      <SidebarIcon name={item.iconName} />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>

                  {dynamicBadge ? (
                    <span className="shrink-0 rounded-full bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 border border-rose-200">
                      {dynamicBadge}
                    </span>
                  ) : isActive ? (
                    <ChevronRight size={13} className="shrink-0 text-[#F26522]" />
                  ) : null}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Footer Actions */}
      <div className="border-t border-gray-100 p-3 flex flex-col gap-1">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <LogOut size={15} />
          <span>Keluar Sesi</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[258px] shrink-0 h-screen sticky top-0">
        {sidebarBody}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-gray-900/40 backdrop-blur-[1px]"
          />
          <div className="relative z-10 w-[268px] max-w-[85vw] h-full">
            {sidebarBody}
          </div>
        </div>
      ) : null}
    </>
  );
}
