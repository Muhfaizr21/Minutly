"use client";

import React, { useState } from "react";
import { Lightbulb, Plus, TrendingUp } from "lucide-react";
import {
  MEETING_ANALYTICS_ROWS,
  TOP_TEMPLATES,
} from "@/lib/landing-data";
import { Button } from "@/components/ui/Button";

export function WorkspaceAnalyticsDashboardVisual() {
  const [divisionFilter, setDivisionFilter] = useState<
    "All" | "Product" | "Engineering" | "Sales"
  >("All");

  const filteredRows =
    divisionFilter === "All"
      ? MEETING_ANALYTICS_ROWS
      : MEETING_ANALYTICS_ROWS.filter((row) => row.division === divisionFilter);

  return (
    <div className="mx-auto flex h-full w-full max-w-[960px] flex-col gap-4">
      {/* 1:1 Three Tilted Floating Graph Cards (.graph-cards-container) */}
      <div className="graph-cards-container relative mx-auto h-[175px] w-full max-w-[780px] select-none">
        {/* Left Card: Division Donut */}
        <div
          style={{
            left: "var(--left-card-left)",
            top: "var(--left-card-top)",
            transform: "rotate(var(--left-card-rotate))",
          }}
          className="scatter-card-inner absolute z-10 w-[190px] sm:w-[210px] rounded-2xl bg-white p-3 shadow-border-default"
        >
          <p className="text-[11px] font-bold text-primary mb-1.5">
            Porsi Rapat Divisi
          </p>
          <div className="flex items-center gap-2.5">
            <svg viewBox="0 0 64 64" className="h-12 w-12 -rotate-90 shrink-0">
              <circle
                cx="32"
                cy="32"
                r="20"
                fill="none"
                stroke="#EB6928"
                strokeWidth="12"
                strokeDasharray="56 126"
              />
              <circle
                cx="32"
                cy="32"
                r="20"
                fill="none"
                stroke="#EE5968"
                strokeWidth="12"
                strokeDasharray="44 126"
                strokeDashoffset="-56"
              />
              <circle
                cx="32"
                cy="32"
                r="20"
                fill="none"
                stroke="#B26BF5"
                strokeWidth="12"
                strokeDasharray="26 126"
                strokeDashoffset="-100"
              />
            </svg>
            <div className="flex flex-col gap-0.5 text-[10px] font-bold text-secondary">
              <span>45% Product</span>
              <span>35% Engineering</span>
              <span>20% Sales</span>
            </div>
          </div>
        </div>

        {/* Center Card: Completion Rate Trend */}
        <div
          style={{
            left: "var(--center-card-left)",
            top: "var(--center-card-top)",
            transform: "translateX(-50%)",
          }}
          className="scatter-card-inner absolute z-20 w-[215px] sm:w-[240px] rounded-2xl bg-white p-3.5 shadow-overlay"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-primary">
              Tingkat Selesai To-Do (%)
            </span>
            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
              +24%
            </span>
          </div>
          <svg viewBox="0 0 200 60" className="w-full h-12 overflow-visible">
            <path
              d="M 4 48 Q 52 38, 96 26 T 196 8"
              fill="none"
              stroke="#EB6928"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M 4 54 Q 60 46, 108 36 T 196 20"
              fill="none"
              stroke="#B26BF5"
              strokeWidth="2.5"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />
          </svg>
          <div className="flex justify-between text-[10px] font-semibold text-muted">
            <span>Product</span>
            <span>Engineering</span>
            <span>Sales</span>
          </div>
        </div>

        {/* Right Card: Input Mix */}
        <div
          style={{
            right: "var(--right-card-right)",
            top: "var(--right-card-top)",
            transform: "rotate(var(--right-card-rotate))",
          }}
          className="scatter-card-inner absolute z-10 w-[185px] sm:w-[205px] rounded-2xl bg-white p-3 shadow-border-default"
        >
          <p className="text-[11px] font-bold text-primary mb-1.5">
            Sumber Input Rapat
          </p>
          <div className="flex flex-col gap-1.5 text-[10px] font-bold text-secondary">
            <div className="flex items-center justify-between">
              <span>Upload Audio/MP4</span>
              <span className="text-primary">58%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-ink-100">
              <div className="h-full w-[58%] rounded-full bg-[#06B6D4]" />
            </div>
            <div className="flex items-center justify-between">
              <span>Browser Mic / Meet</span>
              <span className="text-primary">42%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-ink-100">
              <div className="h-full w-[42%] rounded-full bg-[#10B981]" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Analytics Table Card */}
      <div className="rounded-2xl bg-page p-4 sm:p-5 shadow-border-default flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <p className="text-sm font-bold text-primary">Workspace Analytics</p>
            <div className="flex items-center gap-1 rounded-lg bg-foundation p-1">
              {(["All", "Product", "Engineering", "Sales"] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setDivisionFilter(tab)}
                    className={`rounded-md px-2 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      divisionFilter === tab
                        ? "bg-white text-primary shadow-sm"
                        : "text-secondary hover:text-primary"
                    }`}
                  >
                    {tab === "All" ? "Semua" : tab}
                  </button>
                ),
              )}
            </div>
          </div>

          <Button variant="secondary" size="sm" href="#hero-section">
            <Plus size={13} />
            <span>New Meeting</span>
          </Button>
        </div>

        {/* KPI Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 rounded-xl bg-foundation p-3">
          <div>
            <p className="text-[11px] text-muted font-semibold">Total Rapat</p>
            <p className="text-base font-extrabold text-primary">42</p>
          </div>
          <div>
            <p className="text-[11px] text-muted font-semibold">Menit Diproses</p>
            <p className="text-base font-extrabold text-primary">1,480m</p>
          </div>
          <div>
            <p className="text-[11px] text-muted font-semibold">Action Items</p>
            <p className="text-base font-extrabold text-primary">186</p>
          </div>
          <div>
            <p className="text-[11px] text-muted font-semibold">Done Rate</p>
            <p className="text-base font-extrabold text-emerald-700">93.8%</p>
          </div>
          <div className="hidden sm:block">
            <p className="text-[11px] text-muted font-semibold">Biaya AI / Rapat</p>
            <p className="text-base font-extrabold text-primary">$0.14</p>
          </div>
        </div>

        {/* Rows */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-default text-[11px] font-bold text-muted">
                <th className="pb-2 pr-3">Judul Rapat</th>
                <th className="pb-2 px-2 hidden sm:table-cell">Tanggal</th>
                <th className="pb-2 px-2 hidden md:table-cell">Keputusan Utama</th>
                <th className="pb-2 px-2 text-right">To-Do</th>
                <th className="pb-2 pl-2 text-right">Selesai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle text-xs">
              {filteredRows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-foundation/70 transition-colors"
                >
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-ink-200 text-[11px] font-extrabold text-ink-800">
                        {row.initial}
                      </span>
                      <span className="font-bold text-primary truncate max-w-[180px] sm:max-w-[220px]">
                        {row.title}
                      </span>
                      {row.isExternal ? (
                        <span className="rounded bg-orange-50 px-1.5 py-0.5 text-[10px] font-bold text-orange-700">
                          Ext
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="py-2.5 px-2 text-secondary hidden sm:table-cell">
                    {row.date}
                  </td>
                  <td className="py-2.5 px-2 text-secondary hidden md:table-cell max-w-[260px] truncate">
                    {row.noteHighlight}
                  </td>
                  <td className="py-2.5 px-2 text-right font-semibold text-primary">
                    {row.actionItems}
                  </td>
                  <td className="py-2.5 pl-2 text-right font-extrabold text-emerald-700">
                    {row.completionRate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function TopProductiveTemplatesVisual() {
  const [sortBy, setSortBy] = useState<"completion" | "speed">("completion");

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 rounded-2xl bg-page p-4 shadow-border-default">
      <div className="flex items-center justify-between">
        <h5 className="font-heading text-base font-medium text-primary">
          Template Paling Produktif
        </h5>
        <div className="flex items-center gap-1 rounded-lg bg-foundation p-1">
          <button
            type="button"
            onClick={() => setSortBy("completion")}
            className={`rounded-md px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
              sortBy === "completion"
                ? "bg-white text-primary shadow-sm"
                : "text-secondary"
            }`}
          >
            Selesai
          </button>
          <button
            type="button"
            onClick={() => setSortBy("speed")}
            className={`rounded-md px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
              sortBy === "speed"
                ? "bg-white text-primary shadow-sm"
                : "text-secondary"
            }`}
          >
            Kecepatan
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {TOP_TEMPLATES.map((tpl) => (
          <div
            key={tpl.rank}
            className="flex items-start gap-3 rounded-xl bg-white p-3 shadow-border-subtle"
          >
            <h4 className="font-heading font-medium text-h4 text-secondary w-5 text-center pt-0.5 shrink-0">
              {tpl.rank}
            </h4>

            <div className="min-w-0 flex-1 flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${tpl.accentBg}`}
                  >
                    {tpl.avatarInitials}
                  </span>
                  <span className="truncate text-xs font-bold text-primary">
                    {tpl.templateName}
                  </span>
                </div>
                <span className="shrink-0 text-xs font-extrabold text-emerald-700">
                  {sortBy === "completion"
                    ? `${tpl.completions} ${tpl.metricUnit}`
                    : `${4 - tpl.rank + 1}.2x cepat`}
                </span>
              </div>

              <p className="text-[11px] text-secondary truncate">
                <span className="font-bold text-primary">Struktur: </span>
                {tpl.triggerTag}
              </p>
              <p className="text-[11px] text-muted truncate">
                <span className="font-bold text-secondary">Dampak: </span>
                {tpl.outcomeTag}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SprintInsightsVisual() {
  const [pickedAction, setPickedAction] = useState<"A" | "B">("A");

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 rounded-2xl bg-page p-4 shadow-border-default">
      {/* Insights Summary */}
      <div className="rounded-xl bg-white p-4 shadow-border-subtle flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-primary">
            Minutly&apos;s Insights
          </span>
          <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700">
            Evaluasi Sprint Q4
          </span>
        </div>

        <div className="flex items-start gap-2 text-xs text-secondary leading-relaxed">
          <TrendingUp size={15} className="mt-0.5 shrink-0 text-emerald-600" />
          <p>
            Workspace Anda{" "}
            <span className="font-bold text-emerald-700">
              melampaui target eksekusi To-Do sebesar +24%
            </span>{" "}
            sejak mengaktifkan Auto-Sync Notion & pengingat n8n jam 08:00.
          </p>
        </div>

        <div className="flex items-start gap-2 text-xs text-secondary leading-relaxed">
          <Lightbulb size={15} className="mt-0.5 shrink-0 text-sky-600" />
          <p>
            Rapat dengan durasi 25–45 menit menghasilkan{" "}
            <span className="font-bold text-primary">
              45% rasio penyelesaian tugas lebih tinggi
            </span>{" "}
            dibanding rapat tanpa agenda template.
          </p>
        </div>
      </div>

      {/* Recommended Actions */}
      <div className="flex flex-col gap-2">
        <span className="px-1 text-[11px] font-bold uppercase tracking-wider text-muted">
          Rekomendasi Tindakan
        </span>

        <button
          type="button"
          onClick={() => setPickedAction("A")}
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all cursor-pointer ${
            pickedAction === "A"
              ? "border-ink-700 bg-white shadow-border-default"
              : "border-border-default bg-foundation hover:bg-white"
          }`}
        >
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-ink-800 text-[10px] font-extrabold text-white">
            A
          </span>
          <div>
            <p className="text-xs font-bold text-primary">
              Terapkan preset Weekly Standup sebagai default tim
            </p>
            <p className="text-[11px] text-secondary mt-0.5">
              Minutly otomatis memakai format ringkas ini pada setiap rapat baru
              minggu depan.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setPickedAction("B")}
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all cursor-pointer ${
            pickedAction === "B"
              ? "border-ink-700 bg-white shadow-border-default"
              : "border-border-default bg-foundation hover:bg-white"
          }`}
        >
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-ink-200 text-[10px] font-extrabold text-ink-800">
            B
          </span>
          <div>
            <p className="text-xs font-bold text-primary">
              Buka laporan AI Cost & Usage bulanan
            </p>
            <p className="text-[11px] text-secondary mt-0.5">
              Tinjau efisiensi pemakaian kuota menit STT dan token LLM per divisi.
            </p>
          </div>
        </button>
      </div>
    </div>
  );
}
