"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calendar,
  Clock,
  Coins,
  Play,
  RefreshCw,
  Terminal,
  UserPlus,
} from "lucide-react";
import {
  COST_SPARKLINE_ORANGE,
  INITIAL_PIPELINE_JOBS,
  INITIAL_QUOTA_REQUESTS,
  PROVIDER_COST_CHART_DATA,
  REVENUE_SPARKLINE_TEAL,
  SCHEDULED_CRON_EVENTS,
  STAGE_RADIAL_DATA,
  TOP_WORKSPACES_RANKING,
  WEEKLY_ATTENDANCE_CHART_DATA,
} from "@/lib/superadmin-data";
import type { PendingQuotaRequest, PipelineJobItem } from "@/types/superadmin";
import { PageHeaderBar, type ReportPeriod } from "@/components/superadmin/PageHeaderBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

function PlanStatusCard() {
  const segments = Array.from({ length: 34 }, (_, idx) => {
    if (idx < 19) return { color: "bg-[#F26522]", tier: "Paket Free" };
    if (idx < 30) return { color: "bg-[#1B4965]", tier: "Paket Pro" };
    return { color: "bg-[#FBBF24]", tier: "Paket Team" };
  });

  return (
    <div className={CARD}>
      <div className="flex items-center justify-between mb-3.5">
        <h2 className="text-[14px] font-bold text-gray-900">
          Status &amp; Paket Workspace
        </h2>
        <Link
          href="/superadmin/plans"
          className="rounded-md border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
        >
          Lihat Semua
        </Link>
      </div>

      <div className="flex items-center gap-[3px] h-8 mb-4">
        {segments.map((seg, idx) => (
          <span
            key={idx}
            title={seg.tier}
            className={`h-full flex-1 rounded-[2px] transition-opacity hover:opacity-80 ${seg.color}`}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 border-t border-gray-100 pt-3">
        <div>
          <p className="text-lg font-extrabold text-gray-900 leading-tight">
            1,054
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
            <span className="h-3 w-[3px] rounded-full bg-[#F26522]" />
            Paket Free
          </p>
        </div>
        <div>
          <p className="text-lg font-extrabold text-gray-900 leading-tight">
            568
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
            <span className="h-3 w-[3px] rounded-full bg-[#1B4965]" />
            Paket Pro
          </p>
        </div>
        <div>
          <p className="text-lg font-extrabold text-gray-900 leading-tight">
            80
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
            <span className="h-3 w-[3px] rounded-full bg-[#FBBF24]" />
            Paket Team
          </p>
        </div>
      </div>
    </div>
  );
}

function StageRadialCard({ period }: { readonly period: ReportPeriod }) {
  const legend = [
    { label: "Transkripsi (STT)", value: 45, dot: "bg-[#F26522]" },
    { label: "Ringkasan (LLM)", value: 68, dot: "bg-[#F59E0B]" },
    { label: "Distribusi (n8n)", value: 12, dot: "bg-[#1B4965]" },
  ] as const;

  return (
    <div className={CARD}>
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-[14px] font-bold text-gray-900">
          Distribusi Tahap Pipeline
        </h2>
        <span className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
          <Calendar size={11} className="text-gray-400" /> {period}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="h-[110px] w-[140px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="86%"
              innerRadius="38%"
              outerRadius="108%"
              barSize={9}
              data={[...STAGE_RADIAL_DATA]}
              startAngle={180}
              endAngle={0}
            >
              <RadialBar
                background={{ fill: "#F3F4F6" }}
                dataKey="value"
                cornerRadius={6}
              />
              <Tooltip
                formatter={(val) => [`${String(val ?? 0)}%`, "Beban"]}
                contentStyle={{
                  fontSize: "11px",
                  borderRadius: "8px",
                  border: "1px solid #E5E7EB",
                }}
              />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 flex flex-col gap-2">
          {legend.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between text-xs"
            >
              <span className="flex items-center gap-1.5 text-gray-600">
                <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                {item.label}
              </span>
              <span className="font-bold text-gray-900">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OverviewStatisticsOuterCard({
  period,
}: {
  readonly period: ReportPeriod;
}) {
  const multiplier = period === "Mingguan" ? 0.25 : period === "Tahunan" ? 12 : 1;
  const workspacesVal = period === "Mingguan" ? "412" : "1,848";
  const signupsVal = period === "Mingguan" ? "312" : period === "Tahunan" ? "14,920" : "1,248";
  const mrrVal = `Rp ${Math.round(160 * multiplier)}jt`;

  const stats = [
    {
      label: "Total Workspace",
      value: workspacesVal,
      sub: "Ringkasan tenant aktif",
      delta: "+18%",
      positive: true,
      iconBg: "bg-[#F26522]",
      icon: Building2,
    },
    {
      label: "Pendaftar Baru",
      value: signupsVal,
      sub: "Seluruh paket langganan",
      delta: "+22%",
      positive: true,
      iconBg: "bg-[#1B4965]",
      icon: UserPlus,
    },
    {
      label: "Error n8n Hari Ini",
      value: "12",
      sub: "Job gagal perlu tinjauan",
      delta: "-18%",
      positive: false,
      iconBg: "bg-[#1E293B]",
      icon: AlertTriangle,
    },
    {
      label: "Total MRR Platform",
      value: mrrVal,
      sub: "Pendapatan langganan rutin",
      delta: "+16%",
      positive: true,
      iconBg: "bg-[#9333EA]",
      icon: Coins,
    },
  ] as const;

  return (
    <div className={`${CARD} h-full flex flex-col justify-between`}>
      <div className="flex items-center justify-between mb-3.5">
        <h2 className="text-[14px] font-bold text-gray-900">
          Statistik Ringkas Platform
        </h2>
        <span className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
          <Calendar size={11} className="text-gray-400" /> {period}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="rounded-xl border border-gray-200/80 bg-white p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${s.iconBg}`}
                >
                  <Icon size={16} />
                </span>
                <span className="text-xs font-semibold text-gray-700">
                  {s.label}
                </span>
              </div>

              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="text-[22px] font-extrabold text-gray-900 leading-none">
                    {s.value}
                  </p>
                  <p className="mt-1.5 text-[11px] text-gray-400">{s.sub}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[11px] font-bold ${
                      s.positive ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {s.delta}
                  </span>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-white ${
                      s.positive ? "bg-[#10B981]" : "bg-[#EF4444]"
                    }`}
                  >
                    {s.positive ? (
                      <ArrowUpRight size={12} />
                    ) : (
                      <ArrowDownRight size={12} />
                    )}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function JobTrendChartCard({ period }: { readonly period: ReportPeriod }) {
  const factor = period === "Tahunan" ? 1.35 : period === "Mingguan" ? 0.85 : 1;
  const chartData = WEEKLY_ATTENDANCE_CHART_DATA.map((d) => ({
    day: d.day,
    completed: Math.round(d.completed * factor),
    queued: Math.round(d.queued * factor),
    failed: Math.round(d.failed * factor),
  }));

  return (
    <div className={CARD}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[14px] font-bold text-gray-900">
          Tren Pipeline &amp; Menit Audio
        </h2>
        <span className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
          <Calendar size={11} className="text-gray-400" /> {period}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-4 text-xs">
          <span>
            <strong className="text-sm font-extrabold text-gray-900">82</strong>{" "}
            <span className="text-gray-500">Selesai</span>
          </span>
          <span>
            <strong className="text-sm font-extrabold text-gray-900">11</strong>{" "}
            <span className="text-gray-500">Antrean</span>
          </span>
          <span>
            <strong className="text-sm font-extrabold text-gray-900">6</strong>{" "}
            <span className="text-gray-500">Gagal</span>
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-semibold text-gray-600">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#F26522]" /> Selesai
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#1B4965]" /> Antrean
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#FBBF24]" /> Gagal
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_168px] gap-4 items-center">
        <div className="h-[225px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              barSize={18}
              margin={{ top: 4, right: 8, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#F1F5F9"
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#6B7280" }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#9CA3AF" }}
              />
              <Tooltip
                cursor={{ fill: "#F9FAFB" }}
                contentStyle={{
                  fontSize: "12px",
                  borderRadius: "10px",
                  border: "1px solid #E5E7EB",
                }}
              />
              <Bar
                dataKey="completed"
                name="Selesai"
                stackId="a"
                fill="#F26522"
                radius={[0, 0, 4, 4]}
              />
              <Bar
                dataKey="queued"
                name="Antrean"
                stackId="a"
                fill="#1B4965"
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="failed"
                name="Gagal"
                stackId="a"
                fill="#FBBF24"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="rounded-lg border border-gray-200 px-3.5 py-2.5 text-center">
            <p className="text-[11px] text-gray-500">Rata-rata Proses</p>
            <p className="mt-0.5 text-base font-extrabold text-gray-900">
              24.5 dtk
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 px-3.5 py-2.5 text-center">
            <p className="text-[11px] text-gray-500">Retry Berhasil</p>
            <p className="mt-0.5 text-base font-extrabold text-gray-900">12</p>
          </div>
          <div className="rounded-lg border border-gray-200 px-3.5 py-2.5 text-center">
            <p className="text-[11px] text-gray-500">Tingkat Sukses</p>
            <p className="mt-0.5 text-base font-extrabold text-gray-900">
              97.2%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProviderDistributionCard() {
  return (
    <div className={`${CARD} h-full flex flex-col justify-between`}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[14px] font-bold text-gray-900">
          Distribusi Biaya AI
        </h2>
        <Link
          href="/superadmin/ai-cost"
          className="rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
        >
          Lihat Semua
        </Link>
      </div>

      <div className="h-[245px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={[...PROVIDER_COST_CHART_DATA]}
            barSize={44}
            margin={{ top: 12, right: 6, left: 6, bottom: 0 }}
          >
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "#6B7280", fontWeight: 600 }}
            />
            <Tooltip
              cursor={{ fill: "transparent" }}
              formatter={(val) => [`${String(val ?? 0)}%`, "Porsi Biaya"]}
              contentStyle={{
                fontSize: "12px",
                borderRadius: "10px",
                border: "1px solid #E5E7EB",
              }}
            />
            <Bar dataKey="percent" fill="#FCE5DA" radius={[8, 8, 8, 8]}>
              <LabelList
                dataKey="percent"
                position="insideBottom"
                formatter={(v) => `${String(v ?? "")}%`}
                style={{ fontSize: "11px", fontWeight: 700, fill: "#1F2937" }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function TopWorkspacesLollipopCard() {
  const [range, setRange] = useState<"1H" | "7H" | "1B" | "1T">("1H");
  const factor = range === "1H" ? 1 : range === "7H" ? 0.94 : range === "1B" ? 0.9 : 0.86;
  const chartData = TOP_WORKSPACES_RANKING.map((item) => ({
    ...item,
    scoreAdjusted: Math.round(item.score * factor),
  }));

  return (
    <div className={CARD}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[14px] font-bold text-gray-900">
          Workspace Teraktif (Pemakaian)
        </h2>

        <div className="flex items-center gap-1 rounded-md border border-gray-200 p-0.5 bg-gray-50">
          {(["1H", "7H", "1B", "1T"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`rounded px-2 py-0.5 text-[10px] font-bold cursor-pointer transition-colors ${
                range === r
                  ? "bg-[#F26522] text-white"
                  : "text-gray-600 hover:bg-white"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[155px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            barSize={5}
            margin={{ top: 10, right: 6, left: -24, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#F3F4F6"
            />
            <YAxis
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: "#9CA3AF" }}
            />
            <XAxis dataKey="initials" hide />
            <Tooltip
              cursor={{ fill: "#F9FAFB" }}
              formatter={(v) => [`${String(v ?? 0)} poin`, "Aktivitas"]}
              contentStyle={{
                fontSize: "11px",
                borderRadius: "8px",
                border: "1px solid #E5E7EB",
              }}
            />
            <Bar dataKey="scoreAdjusted" fill="#CBD5E1" radius={[4, 4, 0, 0]}>
              {chartData.map((entry) => (
                <Cell key={entry.initials} fill="#CBD5E1" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-1 grid grid-cols-10 gap-1 pl-6">
        {chartData.map((item) => (
          <div key={item.initials} className="flex flex-col items-center">
            <span
              title={`${item.name} (${item.minutes} mnt)`}
              style={{ backgroundColor: item.color }}
              className="flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold text-white ring-2 ring-white shadow-sm"
            >
              {item.initials}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardOverview() {
  const [period, setPeriod] = useState<ReportPeriod>("Bulanan");
  const [jobs, setJobs] = useState<readonly PipelineJobItem[]>(
    INITIAL_PIPELINE_JOBS,
  );
  const [requests, setRequests] = useState<readonly PendingQuotaRequest[]>(
    INITIAL_QUOTA_REQUESTS,
  );

  const handleRetryJob = (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? { ...j, status: "Diproses", errorMessage: undefined }
          : j,
      ),
    );
  };

  const handleResolveRequest = (id: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };

  const donutRingData = [
    { name: "Sehat", value: 88 },
    { name: "Idle", value: 12 },
  ];

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Dasbor Admin"
        breadcrumb="Dasbor Admin"
        period={period}
        onPeriodChange={setPeriod}
        primaryCtaLabel="Tambah Baru"
        primaryCtaHref="/superadmin/plans"
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        {/* ROW 1 */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-5 flex flex-col gap-5">
            <PlanStatusCard />
            <StageRadialCard period={period} />
          </div>
          <div className="xl:col-span-7">
            <OverviewStatisticsOuterCard period={period} />
          </div>
        </div>

        {/* ROW 2 */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-8">
            <JobTrendChartCard period={period} />
          </div>
          <div className="xl:col-span-4">
            <ProviderDistributionCard />
          </div>
        </div>

        {/* ROW 3 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Col 1: Error Pipeline Hari Ini */}
          <div className={CARD}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[14px] font-bold text-gray-900">
                Error Pipeline Hari Ini
              </h2>
              <Link
                href="/superadmin/pipeline"
                className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
              >
                Hari Ini
              </Link>
            </div>

            <div className="flex flex-col divide-y divide-gray-100">
              {jobs.slice(0, 5).map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between gap-2.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-100 text-[10px] font-extrabold text-[#F26522]">
                      {job.workspaceName.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">
                        {job.workspaceName}
                      </p>
                      <p className="text-[11px] text-gray-400 truncate">
                        {job.stage} · {job.id}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-[11px] font-semibold text-gray-700">
                      {job.timestamp}
                    </p>
                    {job.status === "Gagal" ? (
                      <button
                        type="button"
                        onClick={() => handleRetryJob(job.id)}
                        className="mt-0.5 inline-flex items-center gap-1 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 hover:bg-rose-100 cursor-pointer"
                      >
                        <RefreshCw size={9} /> Coba Ulang
                      </button>
                    ) : (
                      <span className="mt-0.5 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        {job.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Col 2: Statistik Margin & Worker + Banner Teal Gelap */}
          <div className="flex flex-col gap-4">
            <div className={`${CARD} flex-1 flex flex-col justify-between`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[14px] font-bold text-gray-900">
                  Statistik Margin &amp; Worker
                </h2>
                <span className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
                  Mingguan
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3">
                <div>
                  <p className="text-[10px] text-gray-400">Total Job</p>
                  <p className="text-lg font-extrabold text-gray-900">487</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400">Worker</p>
                  <p className="text-lg font-extrabold text-gray-900">24</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400">Rata Waktu</p>
                  <p className="text-lg font-extrabold text-gray-900">28 dtk</p>
                </div>
              </div>

              <div className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100 mb-3.5">
                <div className="w-[40%] bg-[#F26522]" />
                <div className="w-[20%] bg-[#FBBF24]" />
                <div className="w-[23%] bg-[#EC4899]" />
                <div className="w-[17%] bg-[#10B981]" />
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                <div className="border-l-2 border-[#F26522] pl-2">
                  <p className="text-gray-400">Transkripsi</p>
                  <p className="font-bold text-gray-900">40% · 195 Job</p>
                </div>
                <div className="border-l-2 border-[#FBBF24] pl-2">
                  <p className="text-gray-400">Ringkasan</p>
                  <p className="font-bold text-gray-900">20% · 97 Job</p>
                </div>
                <div className="border-l-2 border-[#EC4899] pl-2">
                  <p className="text-gray-400">Distribusi</p>
                  <p className="font-bold text-gray-900">23% · 112 Job</p>
                </div>
                <div className="border-l-2 border-[#10B981] pl-2">
                  <p className="text-gray-400">Tersinkron</p>
                  <p className="font-bold text-gray-900">17% · 83 Job</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#134353] px-5 py-4 text-white flex items-center justify-between shadow-sm">
              <div>
                <p className="text-xs font-medium text-white/75">
                  Antrean Job n8n Aktif
                </p>
                <p className="mt-0.5 text-2xl font-extrabold">80</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center -space-x-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#134353] bg-[#F26522] text-[10px] font-bold">
                    W1
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#134353] bg-purple-600 text-[10px] font-bold">
                    W2
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#134353] bg-emerald-600 text-[10px] font-bold">
                    W3
                  </span>
                </div>

                <div className="relative h-12 w-12">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutRingData}
                        dataKey="value"
                        innerRadius={16}
                        outerRadius={22}
                        startAngle={90}
                        endAngle={-270}
                        stroke="none"
                      >
                        <Cell fill="#F26522" />
                        <Cell fill="rgba(255,255,255,0.2)" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold">
                    88%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Col 3: Jadwal Cron & Audit n8n */}
          <div className={`${CARD} flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[14px] font-bold text-gray-900">
                  Jadwal Cron n8n
                </h2>
                <Link
                  href="/superadmin/scheduler"
                  className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Hari Ini
                </Link>
              </div>

              <div className="flex flex-col gap-3">
                {SCHEDULED_CRON_EVENTS.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-gray-200 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div>
                        <p className="text-xs font-bold text-gray-900">
                          {ev.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-gray-400">
                          <Clock size={11} /> {ev.scheduleTime}
                        </p>
                      </div>
                      <div className="flex items-center -space-x-1.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white bg-[#F26522] text-[9px] font-bold text-white">
                          {ev.workflowCode}
                        </span>
                        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white bg-gray-900 text-[9px] font-bold text-white">
                          {ev.extraCount}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/superadmin/scheduler"
                        className="flex h-7 items-center justify-center gap-1 rounded-md border border-gray-200 text-[11px] font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        <Play size={11} /> Jalankan
                      </Link>
                      <Link
                        href="/superadmin/audit-logs"
                        className="flex h-7 items-center justify-center gap-1 rounded-md border border-gray-200 text-[11px] font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        <Terminal size={11} /> Lihat Log
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/superadmin/scheduler"
              className="mt-3 flex h-8 w-full items-center justify-center gap-1 rounded-md bg-gray-100 text-xs font-bold text-gray-700 hover:bg-gray-200 transition-colors"
            >
              <span>Lihat Semua</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* ROW 4 */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-7 flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className={`${CARD} flex items-center justify-between gap-3`}>
                <div>
                  <p className="text-xs font-semibold text-gray-600">
                    Pengeluaran API AI
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-gray-900">
                    $2,180
                  </p>
                  <p className="mt-1 text-[11px] text-gray-400">
                    Deepgram + Gemini + OpenAI
                  </p>
                </div>

                <div className="h-[58px] w-[110px] shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[...COST_SPARKLINE_ORANGE]} barSize={6}>
                      <Bar dataKey="v" fill="#F26522" radius={[4, 4, 4, 4]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className={`${CARD} flex flex-col justify-between gap-2`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-600">
                    Total Langganan
                  </span>
                  <span className="rounded border border-gray-200 px-2 py-0.5 text-[10px] font-semibold text-gray-500">
                    Mingguan
                  </span>
                </div>

                <div className="flex items-end justify-between gap-2">
                  <div>
                    <p className="text-2xl font-extrabold text-gray-900">
                      Rp 160jt
                    </p>
                    <p className="mt-1 text-[11px] font-bold text-emerald-600">
                      +55% Meningkat
                    </p>
                  </div>

                  <div className="h-[50px] w-[96px] shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[...REVENUE_SPARKLINE_TEAL]} barSize={7}>
                        <Bar dataKey="v" fill="#1B4965" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            <TopWorkspacesLollipopCard />
          </div>

          <div className={`${CARD} xl:col-span-5 flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[14px] font-bold text-gray-900">
                  Persetujuan Tertunda
                </h2>
                <Link
                  href="/superadmin/workspaces"
                  className="rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Lihat Semua
                </Link>
              </div>

              {requests.length === 0 ? (
                <p className="py-10 text-center text-xs text-gray-400">
                  Seluruh permintaan kuota sudah diproses.
                </p>
              ) : (
                <div className="flex flex-col divide-y divide-gray-100">
                  {requests.map((req) => (
                    <div
                      key={req.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${req.avatarBg}`}
                        >
                          {req.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-gray-900 truncate">
                            {req.workspace}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            {req.requestText}
                          </p>
                          <p className="text-[11px] text-gray-500 truncate mt-0.5">
                            Alasan: {req.reason}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleResolveRequest(req.id)}
                          className="rounded-md bg-[#F26522] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#dc5618] cursor-pointer"
                        >
                          Setujui
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResolveRequest(req.id)}
                          className="rounded-md border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                        >
                          Tolak
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
