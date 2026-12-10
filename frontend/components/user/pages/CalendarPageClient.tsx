"use client";

import React, { useState } from "react";
import {
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Link2,
  Mic,
  Plus,
  Users,
  Video,
} from "lucide-react";
import { AdminModal } from "@/components/superadmin/AdminModal";
import { ToggleSwitch } from "@/components/user/shared/ToggleSwitch";
import { UserPageHeader } from "@/components/user/shared/UserPageHeader";
import { UserStatCard } from "@/components/user/shared/UserStatCard";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import type { CalendarEventItem } from "@/types/user";

export function CalendarPageClient() {
  const {
    calendarEvents,
    connectedCalendars,
    templates,
    settings,
    activePlan,
    toggleCalendarAutoJoin,
    toggleCalendarSource,
    addCalendarMeetingLink,
    openNewMeetingModal,
  } = useUserWorkspace();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [dateLabel, setDateLabel] = useState("Senin, 14 Des 2026");
  const [timeRange, setTimeRange] = useState("10:00 – 11:00 WIB");
  const [platform, setPlatform] =
    useState<CalendarEventItem["platform"]>("Google Meet");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [templateName, setTemplateName] = useState(
    templates[0]?.name ?? "General Meeting",
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const activeBots = calendarEvents.filter((e) => e.autoJoin).length;
  const connectedCount =
    (connectedCalendars.google ? 1 : 0) + (connectedCalendars.outlook ? 1 : 0);

  const handleCreateEvent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (title.trim().length < 2 || !meetingUrl.trim()) return;
    addCalendarMeetingLink({
      title,
      dateLabel,
      timeRange,
      platform,
      meetingUrl,
      templateName,
    });
    setIsAddOpen(false);
    setTitle("");
    setMeetingUrl("");
    showToast("Tautan rapat dijadwalkan untuk Auto-Join Bot Minutly.");
  };

  return (
    <div className="space-y-5">
      <UserPageHeader
        breadcrumb="Calendar & Auto-Join"
        title="Kalender Rapat & Auto-Join Bot"
        description="Sinkronkan Google Calendar atau Outlook dan biarkan Minutly Bot masuk otomatis merekam serta mengekstrak notulen."
        actions={
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F26522] to-[#FF7F3F] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-105 cursor-pointer"
          >
            <Plus size={14} /> Tempel Tautan Rapat
          </button>
        }
      />

      {toastMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} /> {toastMsg}
        </div>
      ) : null}

      {/* Row 1: 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <UserStatCard
          label="Rapat Terjadwal"
          value={calendarEvents.length}
          subtitle="7 hari ke depan"
          iconGradientClass="bg-gradient-to-br from-[#F26522] to-[#FF8A4C] shadow-orange-500/20"
          icon={<Calendar size={20} />}
        />
        <UserStatCard
          label="Auto-Join Bot Aktif"
          value={activeBots}
          subtitle="Rekam & transkrip otomatis"
          trendLabel="Siap Masuk"
          trendTone="positive"
          iconGradientClass="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20"
          icon={<Bot size={20} />}
        />
        <UserStatCard
          label="Kalender Terhubung"
          value={connectedCount}
          unit="/ 2"
          subtitle="Google Calendar & Outlook"
          iconGradientClass="bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/20"
          icon={<Link2 size={20} />}
        />
        <UserStatCard
          label="Estimasi Durasi Minggu Ini"
          value={calendarEvents.length * 45}
          unit="mnt"
          subtitle={`Batas paket ${activePlan.name}`}
          iconGradientClass="bg-gradient-to-br from-violet-500 to-purple-600 shadow-purple-500/20"
          icon={<Clock size={20} />}
        />
      </div>

      {/* Connected Calendar Providers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#F26522]">
              <Calendar size={18} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                Google Calendar
              </h2>
              <p className="text-[11px] text-gray-500">
                {connectedCalendars.google
                  ? `Terhubung ke ${settings.email || "akun Google"} · Sinkron otomatis`
                  : "Belum terhubung"}
              </p>
            </div>
          </div>
          <ToggleSwitch
            checked={connectedCalendars.google}
            label="Toggle sinkronisasi Google Calendar"
            onToggle={() => {
              toggleCalendarSource("google");
              showToast("Status koneksi Google Calendar diperbarui.");
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Calendar size={18} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                Microsoft Outlook Calendar
              </h2>
              <p className="text-[11px] text-gray-500">
                {connectedCalendars.outlook
                  ? "Terhubung ke akun Microsoft 365"
                  : "Hubungkan untuk tarik jadwal Microsoft Teams"}
              </p>
            </div>
          </div>
          <ToggleSwitch
            checked={connectedCalendars.outlook}
            label="Toggle sinkronisasi Microsoft Outlook"
            onToggle={() => {
              toggleCalendarSource("outlook");
              showToast("Status koneksi Microsoft Outlook diperbarui.");
            }}
          />
        </div>
      </div>

      {/* Upcoming Events List */}
      <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-gray-900">
              Jadwal Rapat Mendatang
            </h2>
            <p className="text-[11px] text-gray-500">
              Aktifkan Auto-Join agar Minutly Bot otomatis bergabung 1 menit
              sebelum rapat dimulai.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {calendarEvents.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-gray-50/60 p-4 hover:border-orange-200 transition-colors"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-gray-200 text-[#F26522] shadow-2xs">
                  <Video size={18} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-gray-900">
                      {ev.title}
                    </h3>
                    <span className="rounded-md bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#F26522]">
                      {ev.platform}
                    </span>
                    <span className="rounded-md bg-white border border-gray-200 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                      Template: {ev.templateName}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-gray-500">
                    <span>{ev.dateLabel}</span>
                    <span>·</span>
                    <span className="font-semibold text-gray-700">
                      {ev.timeRange}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Users size={12} /> {ev.participantsCount} peserta
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-1.5">
                  <span className="text-[11px] font-semibold text-gray-700">
                    Auto-Join Bot
                  </span>
                  <ToggleSwitch
                    checked={ev.autoJoin}
                    label={`Toggle Auto-Join untuk ${ev.title}`}
                    onToggle={() => {
                      toggleCalendarAutoJoin(ev.id);
                      showToast(
                        ev.autoJoin
                          ? `Auto-Join dimatikan untuk "${ev.title}".`
                          : `Minutly Bot dijadwalkan masuk ke "${ev.title}".`,
                      );
                    }}
                  />
                </div>

                <a
                  href={ev.meetingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Link <ExternalLink size={12} />
                </a>

                <button
                  type="button"
                  onClick={openNewMeetingModal}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#FFF3EC] px-3 py-2 text-xs font-semibold text-[#F26522] hover:bg-orange-100 cursor-pointer"
                >
                  <Mic size={13} /> Rekam
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <AdminModal
        isOpen={isAddOpen}
        title="Tempel Tautan Rapat Online"
        description="Masukkan URL Google Meet, Zoom, atau Teams untuk mengundang Bot Perekam Minutly."
        onClose={() => setIsAddOpen(false)}
      >
        <form onSubmit={handleCreateEvent} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Judul Rapat
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Demo Produk Klien Logistik"
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              URL Rapat (Meet / Zoom / Teams)
            </label>
            <input
              type="url"
              required
              value={meetingUrl}
              onChange={(e) => setMeetingUrl(e.target.value)}
              placeholder="https://meet.google.com/xxx-yyyy-zzz"
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Platform
              </label>
              <select
                value={platform}
                onChange={(e) =>
                  setPlatform(e.target.value as CalendarEventItem["platform"])
                }
                className="h-9 w-full rounded-xl border border-gray-200 bg-white px-2.5 text-xs"
              >
                <option value="Google Meet">Google Meet</option>
                <option value="Zoom">Zoom</option>
                <option value="Microsoft Teams">Microsoft Teams</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Template Notulen
              </label>
              <select
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="h-9 w-full rounded-xl border border-gray-200 bg-white px-2.5 text-xs"
              >
                {templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.name}>
                    {tpl.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Tanggal
              </label>
              <input
                type="text"
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Jam
              </label>
              <input
                type="text"
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#F26522] px-4 py-2 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
            >
              Jadwalkan Auto-Join
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
