"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  ExternalLink,
  FileAudio,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import type { MeetingItem, MeetingStatus } from "@/types/user";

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
  } = useUserWorkspace();

  const [localSearch, setLocalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | MeetingStatus>(
    "ALL",
  );
  const [tagFilter, setTagFilter] = useState<"ALL" | MeetingItem["tag"]>("ALL");

  const combinedQuery = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return meetings.filter((m) => {
      if (statusFilter !== "ALL" && m.status !== statusFilter) return false;
      if (tagFilter !== "ALL" && m.tag !== tagFilter) return false;
      if (!combinedQuery) return true;
      return (
        m.title.toLowerCase().includes(combinedQuery) ||
        m.summaryMd.toLowerCase().includes(combinedQuery) ||
        m.templateName.toLowerCase().includes(combinedQuery)
      );
    });
  }, [meetings, statusFilter, tagFilter, combinedQuery]);

  const tagChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of meetings) {
      counts[m.tag] = (counts[m.tag] ?? 0) + m.durationMinutes;
    }
    return Object.entries(counts).map(([tag, minutes]) => ({ tag, minutes }));
  }, [meetings]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Daftar Rapat &amp; Notulen AI
          </h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Cari judul atau isi notulen, pantau status pipeline n8n, dan buka
            editor detail rapat.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewMeetingModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#F26522] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#DD5718] cursor-pointer"
        >
          <Plus size={15} /> + New Meeting
        </button>
      </div>

      {/* Ringkasan Durasi Rapat per Kategori (Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-2xl border border-gray-200/70 bg-white p-4 shadow-2xs flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Cari judul rapat, ringkasan notulen, atau template..."
              className="h-9 w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3 text-xs focus:border-[#F26522] focus:bg-white focus:outline-none"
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

        <div className="lg:col-span-4 rounded-2xl border border-gray-200/70 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-gray-900 mb-2">
            <span>Menit Diproses per Tag</span>
            <span className="text-[11px] font-medium text-gray-400">
              {meetings.length} Rapat
            </span>
          </div>
          <div className="h-[82px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tagChartData}>
                <XAxis
                  dataKey="tag"
                  tick={{ fontSize: 10, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip
                  formatter={(value) => [`${String(value)} mnt`, "Durasi"]}
                />
                <Bar dataKey="minutes" fill="#F26522" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Daftar Meeting Cards */}
      <div className="grid grid-cols-1 gap-3.5">
        {filtered.map((meeting) => (
          <div
            key={meeting.id}
            className="rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs hover:border-orange-200 transition-colors"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#F26522]">
                  <FileAudio size={19} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/dashboard/meetings/${meeting.id}`}
                      className="text-sm font-bold text-gray-900 hover:text-[#F26522]"
                    >
                      {meeting.title}
                    </Link>
                    <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                      {meeting.tag}
                    </span>
                    <span className="rounded-md bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-[#F26522]">
                      {meeting.templateName}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-gray-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} /> {meeting.dateLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} /> {meeting.durationMinutes} menit
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Sparkles size={12} /> Bahasa: {meeting.language}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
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
                ) : null}

                <Link
                  href={`/dashboard/meetings/${meeting.id}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-orange-50 hover:text-[#F26522]"
                >
                  Buka Detail <ExternalLink size={12} />
                </Link>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-gray-600">
              {meeting.errorMessage ?? meeting.summaryMd}
            </p>
          </div>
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
