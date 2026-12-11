"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { RefreshCw } from "lucide-react";
import type { PaginationMeta } from "@/lib/api-client";
import {
  fetchSuperadminPipeline,
  retryAllFailedJobs,
  retryPipelineJob,
} from "@/lib/superadmin-api";
import type { PipelineJobItem } from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";
import { PaginationBar } from "@/components/ui/PaginationBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function PipelinePageClient() {
  const [jobs, setJobs] = useState<readonly PipelineJobItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [dailySeries, setDailySeries] = useState<
    readonly { readonly hour: string; readonly success: number; readonly failed: number }[]
  >([]);
  const [statusFilter, setStatusFilter] = useState<
    "Semua" | "Gagal" | "Diproses" | "Berhasil"
  >("Semua");
  const [notice, setNotice] = useState<string | null>(null);

  const loadPipeline = useCallback(async () => {
    const res = await fetchSuperadminPipeline({
      page,
      limit: 20,
      status: statusFilter,
    });
    if (res.success && res.data) {
      setJobs(res.data.jobs);
      setPagination(res.data.pagination ?? null);
      setDailySeries(res.data.dailySeries);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    let active = true;
    fetchSuperadminPipeline({
      page,
      limit: 20,
      status: statusFilter,
    })
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        setJobs(res.data.jobs);
        setPagination(res.data.pagination ?? null);
        setDailySeries(res.data.dailySeries);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [page, statusFilter]);

  const handleRetryJob = async (jobId: string) => {
    const res = await retryPipelineJob(jobId);
    if (res.success) {
      setNotice("Job pipeline berhasil dijalankan ulang.");
      await loadPipeline();
    }
  };

  const handleRetryAllFailed = async () => {
    const res = await retryAllFailedJobs();
    if (res.success) {
      setNotice(
        `${res.data?.retriedCount ?? 0} job gagal berhasil dipicu ulang.`,
      );
      await loadPipeline();
    }
  };

  const filtered = jobs;

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Monitor Pipeline & Pemrosesan"
        breadcrumb="Monitor Pipeline"
        primaryCtaLabel="Coba Ulang Semua Gagal"
        onPrimaryCtaClick={handleRetryAllFailed}
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        {notice ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            {notice}
          </div>
        ) : null}

        <div className={CARD}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-gray-900">
              Throughput Eksekusi Pemrosesan Rapat Hari Ini (Per 3 Jam)
            </h2>
            <span className="text-xs font-semibold text-emerald-700">
              Data Riil PostgreSQL job_logs
            </span>
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[...dailySeries]} barSize={24}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F1F5F9"
                />
                <XAxis
                  dataKey="hour"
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
                  contentStyle={{
                    fontSize: "12px",
                    borderRadius: "10px",
                    border: "1px solid #E5E7EB",
                  }}
                />
                <Bar
                  dataKey="success"
                  name="Job Berhasil"
                  stackId="p"
                  fill="#1B4965"
                  radius={[0, 0, 4, 4]}
                />
                <Bar
                  dataKey="failed"
                  name="Job Gagal"
                  stackId="p"
                  fill="#F26522"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={CARD}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-sm font-bold text-gray-900">
              Tabel Antrean Job Langsung
            </h2>
            <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1">
              {(["Semua", "Gagal", "Diproses", "Berhasil"] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStatusFilter(st);
                      setPage(1);
                    }}
                    className={`rounded-md px-2.5 py-1 text-xs font-bold cursor-pointer ${
                      statusFilter === st
                        ? "bg-[#F26522] text-white"
                        : "text-gray-600 hover:bg-white"
                    }`}
                  >
                    {st}
                  </button>
                ),
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="py-10 text-center text-xs text-gray-400">
              Belum ada eksekusi job untuk filter ini.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-[11px] font-bold uppercase text-gray-500">
                    <th className="pb-3 pr-3">ID Job</th>
                    <th className="pb-3 px-3">Workspace &amp; Rapat</th>
                    <th className="pb-3 px-3">Durasi Audio</th>
                    <th className="pb-3 px-3">Tahap</th>
                    <th className="pb-3 px-3">Status &amp; Pesan Error</th>
                    <th className="pb-3 pl-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50/70">
                      <td className="py-3.5 pr-3 font-mono font-bold text-gray-900">
                        {job.id.slice(0, 8)}
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-bold text-gray-900">
                          {job.workspaceName}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          {job.meetingTitle} · {job.timestamp}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-gray-700">
                        {job.audioDuration}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="rounded bg-gray-100 px-2 py-0.5 font-semibold text-gray-700">
                          {job.stage}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            job.status === "Berhasil"
                              ? "bg-emerald-50 text-emerald-700"
                              : job.status === "Diproses"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-rose-50 text-rose-600"
                          }`}
                        >
                          {job.status}
                        </span>
                        {job.errorMessage ? (
                          <p className="mt-1 text-[11px] text-rose-600">
                            {job.errorMessage}
                          </p>
                        ) : null}
                      </td>
                      <td className="py-3.5 pl-3 text-right">
                        {job.status === "Gagal" ? (
                          <button
                            type="button"
                            onClick={() => handleRetryJob(job.id)}
                            className="inline-flex items-center gap-1 rounded-md bg-[#F26522] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#dc5618] cursor-pointer"
                          >
                            <RefreshCw size={12} /> Coba Ulang
                          </button>
                        ) : (
                          <span className="text-[11px] text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <PaginationBar
            pagination={pagination}
            onPageChange={setPage}
            itemLabel="job pipeline"
          />
        </div>
      </div>
    </div>
  );
}
