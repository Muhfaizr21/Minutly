"use client";

import React, { useCallback, useEffect, useState } from "react";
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
  fetchSuperadminDashboard,
  resolveQuotaRequest,
  retryPipelineJob,
  type SuperadminDashboardData,
} from "@/lib/superadmin-api";
import { PageHeaderBar, type ReportPeriod } from "@/components/superadmin/PageHeaderBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

function formatShortMrr(amountIdr: number): string {
  if (amountIdr <= 0) return "Rp 0";
  if (amountIdr >= 1_000_000) {
    return `Rp ${(amountIdr / 1_000_000).toFixed(1)} jt`;
  }
  return `Rp ${amountIdr.toLocaleString("id-ID")}`;
}

export function DashboardOverview() {
  const [period, setPeriod] = useState<ReportPeriod>("Bulanan");
  const [data, setData] = useState<SuperadminDashboardData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [range, setRange] = useState<"1H" | "7H" | "1B" | "1T">("1H");

  const reloadDashboard = useCallback(async (targetPeriod: ReportPeriod) => {
    try {
      const res = await fetchSuperadminDashboard(targetPeriod);
      if (res.success && res.data) {
        setData(res.data);
        setErrorMsg(null);
      } else {
        setErrorMsg(res.error ?? "Gagal memuat metrik dasbor");
      }
    } catch {
      setErrorMsg("Gagal terhubung ke API Superadmin");
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchSuperadminDashboard(period)
      .then((res) => {
        if (!active) return;
        if (res.success && res.data) {
          setData(res.data);
          setErrorMsg(null);
        } else {
          setErrorMsg(res.error ?? "Gagal memuat metrik dasbor");
        }
      })
      .catch(() => {
        if (active) setErrorMsg("Gagal terhubung ke API Superadmin");
      });
    return () => {
      active = false;
    };
  }, [period]);

  const handleRetryJob = async (jobId: string) => {
    const res = await retryPipelineJob(jobId);
    if (res.success) {
      await reloadDashboard(period);
    }
  };

  const handleResolveRequest = async (
    id: string,
    action: "approve" | "reject",
  ) => {
    const res = await resolveQuotaRequest(id, action);
    if (res.success) {
      await reloadDashboard(period);
    }
  };

  const freeCount = data?.planCounts.free ?? 0;
  const proCount = data?.planCounts.pro ?? 0;
  const teamCount = data?.planCounts.team ?? 0;
  const totalPlans = Math.max(1, freeCount + proCount + teamCount);

  const freeSegs = Math.round((freeCount / totalPlans) * 34);
  const proSegs = Math.round((proCount / totalPlans) * 34);
  const segments = Array.from({ length: 34 }, (_, idx) => {
    if (freeCount + proCount + teamCount === 0) {
      return { color: "bg-gray-200", tier: "Belum ada workspace" };
    }
    if (idx < freeSegs) return { color: "bg-[#F26522]", tier: "Paket Free" };
    if (idx < freeSegs + proSegs) {
      return { color: "bg-[#1B4965]", tier: "Paket Pro" };
    }
    return { color: "bg-[#FBBF24]", tier: "Paket Team" };
  });

  const stageTotal = Math.max(
    1,
    (data?.stageCounts.transcribing ?? 0) +
      (data?.stageCounts.summarizing ?? 0) +
      (data?.stageCounts.distributing ?? 0),
  );
  const radialData = [
    {
      name: "Distribusi",
      value: Math.round(
        ((data?.stageCounts.distributing ?? 0) / stageTotal) * 100,
      ),
      fill: "#1B4965",
    },
    {
      name: "Ringkasan",
      value: Math.round(
        ((data?.stageCounts.summarizing ?? 0) / stageTotal) * 100,
      ),
      fill: "#F59E0B",
    },
    {
      name: "Transkripsi",
      value: Math.round(
        ((data?.stageCounts.transcribing ?? 0) / stageTotal) * 100,
      ),
      fill: "#F26522",
    },
  ];

  const stats = [
    {
      label: "Total Workspace",
      value: String(data?.totalWorkspaces ?? 0),
      sub: "Tenant terdaftar di PostgreSQL",
      delta: "Riil DB",
      positive: true,
      iconBg: "bg-[#F26522]",
      icon: Building2,
    },
    {
      label: "Pengguna Terdaftar",
      value: String(data?.totalSignups ?? 0),
      sub: "Seluruh workspace aktif",
      delta: "Aktif",
      positive: true,
      iconBg: "bg-[#1B4965]",
      icon: UserPlus,
    },
    {
      label: "Error Job Hari Ini",
      value: String(data?.failedJobsToday ?? 0),
      sub: "Job gagal perlu tinjauan",
      delta: (data?.failedJobsToday ?? 0) === 0 ? "Aman" : "Perlu Aksi",
      positive: (data?.failedJobsToday ?? 0) === 0,
      iconBg: "bg-[#1E293B]",
      icon: AlertTriangle,
    },
    {
      label: "Pendapatan Terverifikasi",
      value: formatShortMrr(data?.totalMrrIdr ?? 0),
      sub: "Dari tabel financial_ledger",
      delta: (data?.totalMrrIdr ?? 0) > 0 ? "Lunas" : "Rp 0",
      positive: true,
      iconBg: "bg-[#9333EA]",
      icon: Coins,
    },
  ] as const;

  const totalJobsAll =
    (data?.completedJobsTotal ?? 0) +
    (data?.queuedJobsTotal ?? 0) +
    (data?.failedJobsTotal ?? 0);
  const successRate =
    totalJobsAll === 0
      ? 100
      : Math.round(((data?.completedJobsTotal ?? 0) / totalJobsAll) * 100);

  const donutRingData = [
    { name: "Sehat", value: successRate },
    { name: "Lainnya", value: Math.max(0, 100 - successRate) },
  ];

  const topWorkspaces = (data?.topWorkspaces ?? []).map((item) => ({
    ...item,
    scoreAdjusted: item.score,
  }));

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Dasbor Admin"
        breadcrumb="Dasbor Admin"
        period={period}
        onPeriodChange={setPeriod}
        primaryCtaLabel="Kelola Paket"
        primaryCtaHref="/superadmin/plans"
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        {errorMsg ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {errorMsg}
          </div>
        ) : null}

        {/* ROW 1 */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-5 flex flex-col gap-5">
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
                    {freeCount}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
                    <span className="h-3 w-[3px] rounded-full bg-[#F26522]" />
                    Paket Free
                  </p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-gray-900 leading-tight">
                    {proCount}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
                    <span className="h-3 w-[3px] rounded-full bg-[#1B4965]" />
                    Paket Pro
                  </p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-gray-900 leading-tight">
                    {teamCount}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
                    <span className="h-3 w-[3px] rounded-full bg-[#FBBF24]" />
                    Paket Team
                  </p>
                </div>
              </div>
            </div>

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
                      data={radialData}
                      startAngle={180}
                      endAngle={0}
                    >
                      <RadialBar
                        background={{ fill: "#F3F4F6" }}
                        dataKey="value"
                        cornerRadius={6}
                      />
                      <Tooltip
                        formatter={(val) => [`${String(val ?? 0)}%`, "Porsi"]}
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
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-gray-600">
                      <span className="h-2 w-2 rounded-full bg-[#F26522]" />
                      Transkripsi (STT)
                    </span>
                    <span className="font-bold text-gray-900">
                      {data?.stageCounts.transcribing ?? 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-gray-600">
                      <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                      Ringkasan (LLM)
                    </span>
                    <span className="font-bold text-gray-900">
                      {data?.stageCounts.summarizing ?? 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-gray-600">
                      <span className="h-2 w-2 rounded-full bg-[#1B4965]" />
                      Distribusi
                    </span>
                    <span className="font-bold text-gray-900">
                      {data?.stageCounts.distributing ?? 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="xl:col-span-7">
            <div className={`${CARD} h-full flex flex-col justify-between`}>
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="text-[14px] font-bold text-gray-900">
                  Statistik Ringkas Platform (Real PostgreSQL)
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
                          <p className="mt-1.5 text-[11px] text-gray-400">
                            {s.sub}
                          </p>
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
          </div>
        </div>

        {/* ROW 2 */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-8">
            <div className={CARD}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[14px] font-bold text-gray-900">
                  Tren Eksekusi Job Pipeline (7 Hari Terakhir)
                </h2>
                <span className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
                  <Calendar size={11} className="text-gray-400" /> {period}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-4 text-xs">
                  <span>
                    <strong className="text-sm font-extrabold text-gray-900">
                      {data?.completedJobsTotal ?? 0}
                    </strong>{" "}
                    <span className="text-gray-500">Selesai</span>
                  </span>
                  <span>
                    <strong className="text-sm font-extrabold text-gray-900">
                      {data?.queuedJobsTotal ?? 0}
                    </strong>{" "}
                    <span className="text-gray-500">Antrean</span>
                  </span>
                  <span>
                    <strong className="text-sm font-extrabold text-gray-900">
                      {data?.failedJobsTotal ?? 0}
                    </strong>{" "}
                    <span className="text-gray-500">Gagal</span>
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[11px] font-semibold text-gray-600">
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#F26522]" />{" "}
                    Selesai
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#1B4965]" />{" "}
                    Antrean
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
                      data={[...(data?.jobTrends ?? [])]}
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
                    <p className="text-[11px] text-gray-500">Total Job</p>
                    <p className="mt-0.5 text-base font-extrabold text-gray-900">
                      {totalJobsAll}
                    </p>
                  </div>
                  <div className="rounded-lg border border-gray-200 px-3.5 py-2.5 text-center">
                    <p className="text-[11px] text-gray-500">Job Antrean</p>
                    <p className="mt-0.5 text-base font-extrabold text-gray-900">
                      {data?.queuedJobsTotal ?? 0}
                    </p>
                  </div>
                  <div className="rounded-lg border border-gray-200 px-3.5 py-2.5 text-center">
                    <p className="text-[11px] text-gray-500">Tingkat Sukses</p>
                    <p className="mt-0.5 text-base font-extrabold text-gray-900">
                      {successRate}%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="xl:col-span-4">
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
                    data={[...(data?.providerCosts ?? [])]}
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
                      formatter={(val) => [`${String(val ?? 0)}%`, "Porsi"]}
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
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          fill: "#1F2937",
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 3 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Col 1: Job Pipeline Terbaru */}
          <div className={CARD}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[14px] font-bold text-gray-900">
                Aktivitas Pipeline Terbaru
              </h2>
              <Link
                href="/superadmin/pipeline"
                className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
              >
                Lihat Semua
              </Link>
            </div>

            {(data?.recentJobs ?? []).length === 0 ? (
              <p className="py-8 text-center text-xs text-gray-400">
                Belum ada job rapat yang masuk ke database.
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-gray-100">
                {(data?.recentJobs ?? []).slice(0, 5).map((job) => (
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
                          {job.meetingTitle} · {job.stage}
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
            )}
          </div>

          {/* Col 2: Statistik Margin & Worker */}
          <div className="flex flex-col gap-4">
            <div className={`${CARD} flex-1 flex flex-col justify-between`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[14px] font-bold text-gray-900">
                  Ringkasan Eksekusi Worker
                </h2>
                <span className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
                  Real DB
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3">
                <div>
                  <p className="text-[10px] text-gray-400">Total Job</p>
                  <p className="text-lg font-extrabold text-gray-900">
                    {totalJobsAll}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400">Selesai</p>
                  <p className="text-lg font-extrabold text-gray-900">
                    {data?.completedJobsTotal ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400">Tingkat Sukses</p>
                  <p className="text-lg font-extrabold text-gray-900">
                    {successRate}%
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                <div className="border-l-2 border-[#F26522] pl-2">
                  <p className="text-gray-400">Transkripsi</p>
                  <p className="font-bold text-gray-900">
                    {data?.stageCounts.transcribing ?? 0} Job
                  </p>
                </div>
                <div className="border-l-2 border-[#FBBF24] pl-2">
                  <p className="text-gray-400">Ringkasan</p>
                  <p className="font-bold text-gray-900">
                    {data?.stageCounts.summarizing ?? 0} Job
                  </p>
                </div>
                <div className="border-l-2 border-[#EC4899] pl-2">
                  <p className="text-gray-400">Distribusi</p>
                  <p className="font-bold text-gray-900">
                    {data?.stageCounts.distributing ?? 0} Job
                  </p>
                </div>
                <div className="border-l-2 border-[#10B981] pl-2">
                  <p className="text-gray-400">Gagal</p>
                  <p className="font-bold text-gray-900">
                    {data?.failedJobsTotal ?? 0} Job
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#134353] px-5 py-4 text-white flex items-center justify-between shadow-sm">
              <div>
                <p className="text-xs font-medium text-white/75">
                  Antrean Job Pipeline Aktif
                </p>
                <p className="mt-0.5 text-2xl font-extrabold">
                  {data?.queuedJobsTotal ?? 0}
                </p>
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
                  {successRate}%
                </span>
              </div>
            </div>
          </div>

          {/* Col 3: Jadwal Cron & Audit */}
          <div className={`${CARD} flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[14px] font-bold text-gray-900">
                  Jadwal Cron Sistem
                </h2>
                <Link
                  href="/superadmin/scheduler"
                  className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Kelola
                </Link>
              </div>

              <div className="flex flex-col gap-3">
                {(data?.scheduledCrons ?? []).map((ev) => (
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
                      <span className="flex h-6 px-2 items-center justify-center rounded-full bg-[#F26522] text-[9px] font-bold text-white">
                        {ev.workflowCode}
                      </span>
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
                    Pengeluaran API AI (Riil)
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-gray-900">
                    ${(data?.totalAiCostUsd ?? 0).toFixed(2)}
                  </p>
                  <p className="mt-1 text-[11px] text-gray-400">
                    Akumulasi ai_cost_usd dari job_logs
                  </p>
                </div>

                <div className="h-[58px] w-[110px] shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[...(data?.dailyCostSeries ?? [])]}
                      barSize={6}
                    >
                      <Bar dataKey="v" fill="#F26522" radius={[4, 4, 4, 4]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className={`${CARD} flex flex-col justify-between gap-2`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-600">
                    Total Langganan (Ledger)
                  </span>
                  <span className="rounded border border-gray-200 px-2 py-0.5 text-[10px] font-semibold text-gray-500">
                    {period}
                  </span>
                </div>

                <div className="flex items-end justify-between gap-2">
                  <div>
                    <p className="text-2xl font-extrabold text-gray-900">
                      {formatShortMrr(data?.totalMrrIdr ?? 0)}
                    </p>
                    <p className="mt-1 text-[11px] font-bold text-emerald-600">
                      Sinkron dari Upgrade User
                    </p>
                  </div>

                  <div className="h-[50px] w-[96px] shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[...(data?.monthlyRevenueSeries ?? [])]}
                        barSize={7}
                      >
                        <Bar
                          dataKey="v"
                          fill="#1B4965"
                          radius={[3, 3, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            <div className={CARD}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[14px] font-bold text-gray-900">
                  Workspace Teraktif (Pemakaian Kuota)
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
                    data={topWorkspaces}
                    barSize={12}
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
                      formatter={(v) => [`${String(v ?? 0)}%`, "Terpakai"]}
                      contentStyle={{
                        fontSize: "11px",
                        borderRadius: "8px",
                        border: "1px solid #E5E7EB",
                      }}
                    />
                    <Bar
                      dataKey="scoreAdjusted"
                      fill="#CBD5E1"
                      radius={[4, 4, 0, 0]}
                    >
                      {topWorkspaces.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className={`${CARD} xl:col-span-5 flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[14px] font-bold text-gray-900">
                  Persetujuan Tambah Kuota Tertunda
                </h2>
                <Link
                  href="/superadmin/workspaces"
                  className="rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Lihat Workspace
                </Link>
              </div>

              {(data?.pendingQuotaRequests ?? []).length === 0 ? (
                <p className="py-10 text-center text-xs text-gray-400">
                  Belum ada pengajuan tambahan kuota tertunda dari User.
                </p>
              ) : (
                <div className="flex flex-col divide-y divide-gray-100">
                  {(data?.pendingQuotaRequests ?? []).map((req) => (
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
                          onClick={() => handleResolveRequest(req.id, "approve")}
                          className="rounded-md bg-[#F26522] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#dc5618] cursor-pointer"
                        >
                          Setujui
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResolveRequest(req.id, "reject")}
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
