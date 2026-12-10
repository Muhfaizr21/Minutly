"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileAudio,
  Folder,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartTooltip } from "@/components/user/shared/ChartTooltip";
import { UserPageHeader } from "@/components/user/shared/UserPageHeader";
import { UserStatCard } from "@/components/user/shared/UserStatCard";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import { formatDurationMmSs } from "@/lib/meeting-upload";
import { MEETING_FOLDERS } from "@/lib/user-data";
import type { MeetingFolder, MeetingItem, MeetingStatus } from "@/types/user";

function getStatusPill(status: MeetingStatus): string {
  switch (status) {
    case "Completed":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Processing":
      return "bg-orange-50 text-[#F26522] border-orange-200";
    case "Queued":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Failed":
      return "bg-rose-50 text-rose-700 border-rose-200";
  }
}

export function MeetingsPageClient() {
  const {
    meetings,
    globalSearch,
    openNewMeetingModal,
    retryFailedMeeting,
    sendMeetingToIntegrations,
  } = useUserWorkspace();

  const [localSearch, setLocalSearch] = useState("");
  const [folderFilter, setFolderFilter] = useState<"ALL" | MeetingFolder>(
    "ALL",
  );
  const [statusFilter, setStatusFilter] = useState<"ALL" | MeetingStatus>(
    "ALL",
  );
  const [tagFilter, setTagFilter] = useState<"ALL" | MeetingItem["tag"]>("ALL");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const combinedQuery = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return meetings.filter((m) => {
      if (folderFilter !== "ALL" && m.folder !== folderFilter) return false;
      if (statusFilter !== "ALL" && m.status !== statusFilter) return false;
      if (tagFilter !== "ALL" && m.tag !== tagFilter) return false;
      if (!combinedQuery) return true;
      const transcriptMatch = m.transcript.some(
        (seg) =>
          seg.text.toLowerCase().includes(combinedQuery) ||
          seg.speakerName.toLowerCase().includes(combinedQuery),
      );
      return (
        m.title.toLowerCase().includes(combinedQuery) ||
        m.summaryMd.toLowerCase().includes(combinedQuery) ||
        m.templateName.toLowerCase().includes(combinedQuery) ||
        transcriptMatch
      );
    });
  }, [meetings, folderFilter, statusFilter, tagFilter, combinedQuery]);

  const stats = useMemo(() => {
    const totalMinutes = meetings.reduce((acc, m) => acc + m.durationMinutes, 0);
    const completed = meetings.filter((m) => m.status === "Completed").length;
    const queuedOrProcessing = meetings.filter(
      (m) => m.status === "Processing" || m.status === "Queued",
    ).length;
    const failed = meetings.filter((m) => m.status === "Failed").length;
    return {
      totalMinutes,
      completed,
      queuedOrProcessing,
      failed,
      completionRate: Math.round((completed / Math.max(1, meetings.length)) * 100),
    };
  }, [meetings]);

  const tagChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of meetings) {
      counts[m.tag] = (counts[m.tag] ?? 0) + m.durationMinutes;
    }
    return Object.entries(counts).map(([tag, Menit]) => ({ tag, Menit }));
  }, [meetings]);

  const weeklyDurationSeries = [
    { hari: "Sen", Menit: 42 },
    { hari: "Sel", Menit: 35 },
    { hari: "Rab", Menit: 58 },
    { hari: "Kam", Menit: 64 },
    { hari: "Jum", Menit: 49 },
    { hari: "Sab", Menit: 29 },
  ];

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <div className="space-y-5">
      <UserPageHeader
        breadcrumb="Meetings"
        title="Daftar Rapat & Notulen AI"
        description="Telusuri rekaman, ringkasan eksekutif, speaker diarization, serta status orkestrasi workflow n8n WF-1."
        actions={
          <button
            type="button"
            onClick={openNewMeetingModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F26522] to-[#FF7F3F] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-105 cursor-pointer"
          >
            <Plus size={15} /> New Meeting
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
          label="Total Rapat Workspace"
          value={meetings.length}
          subtitle="Rekaman & transkrip tersimpan"
          trendLabel="14%"
          trendTone="positive"
          iconGradientClass="bg-gradient-to-br from-[#F26522] to-[#FF8A4C] shadow-orange-500/20"
          icon={<FileAudio size={20} />}
        />
        <UserStatCard
          label="Total Durasi Diproses"
          value={stats.totalMinutes}
          unit="mnt"
          subtitle="Audio STT + Diarization"
          iconGradientClass="bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/20"
          icon={<Clock size={20} />}
        />
        <UserStatCard
          label="Notulen Siap Baca"
          value={stats.completed}
          subtitle={`${stats.completionRate}% selesai diekstrak AI`}
          trendLabel="Akurat"
          trendTone="positive"
          iconGradientClass="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20"
          icon={<Sparkles size={20} />}
        />
        <UserStatCard
          label="Antrean & Error Pipeline"
          value={stats.queuedOrProcessing}
          subtitle={`${stats.failed} rapat butuh retry WF-1`}
          trendLabel={stats.failed > 0 ? "Perlu Cek" : "Sehat"}
          trendTone={stats.failed > 0 ? "negative" : "positive"}
          iconGradientClass="bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/20"
          icon={<Activity size={20} />}
        />
      </div>

      {/* Row 2: 2 Interactive Recharts Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                Tren Menit Rapat Mingguan
              </h2>
              <p className="text-[11px] text-gray-500">
                Durasi rapat yang diproses ke Object Storage &amp; n8n.
              </p>
            </div>
          </div>
          <div className="h-[170px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={weeklyDurationSeries}
                margin={{ top: 6, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="mtgArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F26522" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#F26522" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis
                  dataKey="hari"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip unitSuffix="mnt" />} />
                <Area
                  type="monotone"
                  dataKey="Menit"
                  stroke="#F26522"
                  strokeWidth={2.5}
                  fill="url(#mtgArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-gray-900">
              Distribusi Menit per Kategori Tag
            </h2>
            <p className="text-[11px] text-gray-500">
              Alokasi waktu diskusi lintas departemen.
            </p>
          </div>
          <div className="h-[170px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={tagChartData}
                margin={{ top: 6, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis
                  dataKey="tag"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#FFF7F2" }}
                  content={<ChartTooltip unitSuffix="mnt" />}
                />
                <Bar
                  dataKey="Menit"
                  fill="#F26522"
                  barSize={24}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Folder Pills + Filter Bar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFolderFilter("ALL")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              folderFilter === "ALL"
                ? "bg-[#F26522] text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:bg-orange-50"
            }`}
          >
            <Folder size={13} /> Semua Folder
          </button>
          {MEETING_FOLDERS.map((folder) => (
            <button
              key={folder}
              type="button"
              onClick={() => setFolderFilter(folder)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                folderFilter === folder
                  ? "bg-[#F26522] text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-orange-50"
              }`}
            >
              <Folder size={13} /> {folder}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-gray-200/80 bg-white p-3.5 shadow-2xs flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Cari judul, ringkasan, atau kata dalam isi transkrip..."
              className="h-9 w-full rounded-xl border border-gray-200 bg-gray-50/70 pl-9 pr-3 text-xs focus:border-[#F26522] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | MeetingStatus)
            }
            className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-700"
          >
            <option value="ALL">Semua Status</option>
            <option value="Completed">Completed</option>
            <option value="Processing">Processing</option>
            <option value="Queued">Queued</option>
            <option value="Failed">Failed</option>
          </select>

          <select
            value={tagFilter}
            onChange={(e) =>
              setTagFilter(e.target.value as "ALL" | MeetingItem["tag"])
            }
            className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-700"
          >
            <option value="ALL">Semua Tag</option>
            <option value="Product">Product</option>
            <option value="Client">Client</option>
            <option value="Engineering">Engineering</option>
            <option value="Marketing">Marketing</option>
            <option value="HR">HR</option>
          </select>
        </div>
      </div>

      {/* Meeting List Cards */}
      <div className="grid grid-cols-1 gap-3.5">
        {filtered.map((meeting) => (
          <article
            key={meeting.id}
            className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs hover:border-orange-200 transition-colors"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-[#F26522]">
                  <FileAudio size={20} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/dashboard/meetings/${meeting.id}`}
                      className="text-sm font-bold text-gray-900 hover:text-[#F26522] transition-colors"
                    >
                      {meeting.title}
                    </Link>
                    <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                      {meeting.tag}
                    </span>
                    <span className="rounded-md bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-[#F26522]">
                      {meeting.templateName}
                    </span>
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                      {meeting.syncBadge}
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-gray-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} /> {meeting.dateLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} /> {meeting.durationMinutes} menit
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Sparkles size={12} /> Bahasa: {meeting.language}
                    </span>
                    <span className="font-medium text-gray-600">
                      {meeting.participants.length} Peserta
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${getStatusPill(
                    meeting.status,
                  )}`}
                >
                  {meeting.status}
                </span>

                {meeting.status === "Failed" ? (
                  <button
                    type="button"
                    onClick={() => retryFailedMeeting(meeting.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    <RefreshCw size={12} /> Retry
                  </button>
                ) : meeting.status === "Completed" ? (
                  <button
                    type="button"
                    onClick={() => {
                      sendMeetingToIntegrations(meeting.id);
                      showToast(`"${meeting.title}" dikirim ke integrasi aktif.`);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-[#F26522] hover:bg-orange-100 cursor-pointer"
                  >
                    <Send size={12} /> Kirim Sync
                  </button>
                ) : null}

                <Link
                  href={`/dashboard/meetings/${meeting.id}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-orange-50 hover:text-[#F26522]"
                >
                  Buka Detail <ExternalLink size={12} />
                </Link>
              </div>
            </div>

            <p className="mt-3 rounded-xl bg-gray-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-gray-600">
              {meeting.errorMessage ?? meeting.summaryMd}
            </p>

            {combinedQuery ? (
              (() => {
                const seg = meeting.transcript.find((s) =>
                  s.text.toLowerCase().includes(combinedQuery),
                );
                if (!seg) return null;
                return (
                  <Link
                    href={`/dashboard/meetings/${meeting.id}?t=${seg.startSec}`}
                    className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-orange-200/70 bg-orange-50/60 px-3.5 py-2 text-[11px] text-gray-700 hover:bg-orange-50"
                  >
                    <span className="truncate">
                      <strong className="text-[#F26522]">
                        {seg.speakerName}:
                      </strong>{" "}
                      &ldquo;{seg.text}&rdquo;
                    </span>
                    <span className="shrink-0 font-mono font-bold text-[#F26522]">
                      @{formatDurationMmSs(seg.startSec)} →
                    </span>
                  </Link>
                );
              })()
            ) : null}
          </article>
        ))}

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center text-xs text-gray-500">
            Tidak ada rapat yang cocok dengan filter pencarian.
          </div>
        ) : null}
      </div>
    </div>
  );
}
