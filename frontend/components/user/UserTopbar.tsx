"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckSquare,
  ChevronDown,
  Database,
  FileAudio,
  LifeBuoy,
  LogOut,
  Menu,
  Mic,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { checkBackendHealth, clearAuthSession } from "@/lib/api-client";
import { AdminModal } from "@/components/superadmin/AdminModal";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import { formatDurationMmSs } from "@/lib/meeting-upload";

interface UserTopbarProps {
  readonly onOpenMobileSidebar: () => void;
}

export function UserTopbar({ onOpenMobileSidebar }: UserTopbarProps) {
  const router = useRouter();
  const {
    globalSearch,
    setGlobalSearch,
    todos,
    meetings,
    settings,
    openNewMeetingModal,
    submitSupportTicket,
  } = useUserWorkspace();

  const [notifOpen, setNotifOpen] = useState(false);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [ticketCategory, setTicketCategory] = useState("Billing & Kuota");
  const [ticketPriority, setTicketPriority] = useState("medium");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketSent, setTicketSent] = useState(false);
  const [backendConnected, setBackendConnected] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    checkBackendHealth()
      .then((res) => {
        if (mounted) {
          setBackendConnected(
            res.success && res.data?.databaseStatus === "connected",
          );
        }
      })
      .catch(() => {
        if (mounted) setBackendConnected(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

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

  const searchHits = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (q.length < 2) return { transcriptHits: [], todoHits: [] };

    const transcriptHits: {
      readonly meetingId: string;
      readonly meetingTitle: string;
      readonly speakerName: string;
      readonly startSec: number;
      readonly text: string;
    }[] = [];

    for (const m of meetings) {
      const titleMatch =
        m.title.toLowerCase().includes(q) ||
        m.summaryMd.toLowerCase().includes(q);
      const segMatch = m.transcript.find(
        (seg) =>
          seg.text.toLowerCase().includes(q) ||
          seg.speakerName.toLowerCase().includes(q),
      );
      if (segMatch) {
        transcriptHits.push({
          meetingId: m.id,
          meetingTitle: m.title,
          speakerName: segMatch.speakerName,
          startSec: segMatch.startSec,
          text: segMatch.text,
        });
      } else if (titleMatch) {
        transcriptHits.push({
          meetingId: m.id,
          meetingTitle: m.title,
          speakerName: "Ringkasan",
          startSec: 0,
          text: m.summaryMd,
        });
      }
    }

    const todoHits = todos
      .filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.assigneeName.toLowerCase().includes(q),
      )
      .slice(0, 4);

    return { transcriptHits: transcriptHits.slice(0, 4), todoHits };
  }, [globalSearch, meetings, todos]);

  const showSearchPopover =
    globalSearch.trim().length >= 2 &&
    (searchHits.transcriptHits.length > 0 || searchHits.todoHits.length > 0);

  const handleLogout = () => {
    clearAuthSession();
    router.replace("/login");
  };

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketMessage.trim()) return;
    const ok = await submitSupportTicket(
      ticketCategory,
      ticketPriority,
      ticketMessage.trim(),
    );
    if (ok) {
      setTicketSent(true);
      setTicketMessage("");
      window.setTimeout(() => {
        setTicketSent(false);
        setTicketOpen(false);
      }, 1500);
    }
  };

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

        <div className="relative w-full max-w-[390px]">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Cari rapat, kata kunci transkrip, atau PIC..."
            aria-label="Pencarian cepat workspace"
            className="h-10 w-full rounded-xl border border-gray-200/80 bg-[#F8F9FB] pl-9 pr-8 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#F26522] focus:bg-white focus:outline-none transition-colors"
          />
          {globalSearch ? (
            <button
              type="button"
              onClick={() => setGlobalSearch("")}
              aria-label="Bersihkan pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X size={14} />
            </button>
          ) : null}

          {showSearchPopover ? (
            <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-gray-200 bg-white p-3.5 shadow-2xl z-40 space-y-3">
              {searchHits.transcriptHits.length > 0 ? (
                <div>
                  <p className="mb-1.5 text-[10px] font-bold uppercase text-gray-400">
                    Hasil Rapat &amp; Isi Transkrip
                  </p>
                  <div className="space-y-1.5">
                    {searchHits.transcriptHits.map((hit) => (
                      <Link
                        key={hit.meetingId}
                        href={`/dashboard/meetings/${hit.meetingId}?t=${hit.startSec}`}
                        onClick={() => setGlobalSearch("")}
                        className="block rounded-xl border border-gray-100 bg-gray-50/70 p-2.5 hover:border-orange-200 hover:bg-orange-50/40"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-900 truncate">
                            <FileAudio size={12} className="text-[#F26522]" />
                            {hit.meetingTitle}
                          </span>
                          <span className="font-mono text-[10px] font-bold text-[#F26522]">
                            @{formatDurationMmSs(hit.startSec)}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-gray-600 line-clamp-1">
                          <strong className="text-gray-800">
                            {hit.speakerName}:
                          </strong>{" "}
                          {hit.text}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}

              {searchHits.todoHits.length > 0 ? (
                <div>
                  <p className="mb-1.5 text-[10px] font-bold uppercase text-gray-400">
                    Action Items
                  </p>
                  <div className="space-y-1">
                    {searchHits.todoHits.map((td) => (
                      <Link
                        key={td.id}
                        href="/dashboard/todos"
                        onClick={() => setGlobalSearch("")}
                        className="flex items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-orange-50/50"
                      >
                        <span className="inline-flex items-center gap-1.5 font-semibold text-gray-900 truncate">
                          <CheckSquare size={12} className="text-[#F26522]" />
                          {td.title}
                        </span>
                        <span className="text-[10px] font-bold text-gray-500">
                          {td.assigneeName}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <span
          title="Status koneksi Next.js -> Golang MVC -> PostgreSQL minutly"
          className={`hidden xl:inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold ${
            backendConnected
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-gray-200 bg-gray-50 text-gray-500"
          }`}
        >
          <Database size={12} />
          {backendConnected === null
            ? "Memeriksa API..."
            : backendConnected
              ? "Go API & PostgreSQL Aktif"
              : "API Terputus"}
        </span>

        <button
          type="button"
          onClick={openNewMeetingModal}
          className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-[#FFF5EE] px-3 py-2 text-xs font-semibold text-[#F26522] hover:bg-orange-100/70 transition-colors cursor-pointer"
        >
          <Mic size={14} />
          <span>Rekam Cepat</span>
        </button>

        <button
          type="button"
          onClick={() => setTicketOpen(true)}
          title="Kirim Tiket Bantuan ke Tim Dukungan"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-gray-200/80 bg-white px-2.5 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
        >
          <LifeBuoy size={14} className="text-[#F26522]" />
          <span className="hidden lg:inline">Bantuan</span>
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
                  Notifikasi &amp; Pengingat
                </h4>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#F26522]">
                  <Sparkles size={11} /> Real-Time DB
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
                      Sedang diproses di mesin internal.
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
          href="/dashboard/settings"
          className="flex items-center gap-2 rounded-xl border border-transparent py-1 pl-1 pr-2 hover:border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#F26522] to-amber-500 text-xs font-bold text-white shadow-xs">
            {initials || "MN"}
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

        <button
          type="button"
          onClick={handleLogout}
          title="Keluar Sesi Akun"
          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50/70 px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 cursor-pointer"
        >
          <LogOut size={14} />
          <span className="hidden md:inline">Keluar</span>
        </button>
      </div>

      <AdminModal
        isOpen={ticketOpen}
        title="Kirim Tiket Bantuan ke Superadmin"
        description="Laporan langsung masuk ke antrean Dukungan & Impersonasi platform Minutly."
        onClose={() => setTicketOpen(false)}
      >
        <form onSubmit={handleTicketSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Kategori Kendala
              </label>
              <select
                value={ticketCategory}
                onChange={(e) => setTicketCategory(e.target.value)}
                className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-xs"
              >
                <option value="Billing & Kuota">Billing &amp; Kuota</option>
                <option value="Transkripsi Error">Transkripsi Error</option>
                <option value="Sinkronisasi OAuth">Sinkronisasi OAuth</option>
                <option value="Bug UI">Bug UI</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Prioritas
              </label>
              <select
                value={ticketPriority}
                onChange={(e) => setTicketPriority(e.target.value)}
                className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-xs"
              >
                <option value="low">Rendah</option>
                <option value="medium">Sedang</option>
                <option value="high">Tinggi</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Detail Kendala / Error
            </label>
            <textarea
              rows={3}
              required
              value={ticketMessage}
              onChange={(e) => setTicketMessage(e.target.value)}
              placeholder="Jelaskan kendala atau ID rapat yang bermasalah..."
              className="w-full rounded-lg border border-gray-200 p-2.5 text-xs"
            />
          </div>

          {ticketSent ? (
            <p className="text-xs font-semibold text-emerald-700">
              Tiket berhasil dikirim ke Superadmin!
            </p>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTicketOpen(false)}
              className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#F26522] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Kirim Tiket
            </button>
          </div>
        </form>
      </AdminModal>
    </header>
  );
}
