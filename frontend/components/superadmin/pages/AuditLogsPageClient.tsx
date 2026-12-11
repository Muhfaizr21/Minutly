"use client";

import React, { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ShieldAlert } from "lucide-react";
import type { PaginationMeta } from "@/lib/api-client";
import {
  fetchSuperadminAuditLogs,
  type AuditLogsOverviewData,
} from "@/lib/superadmin-api";
import { exportRowsToCsv } from "@/lib/csv-export";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";
import { PaginationBar } from "@/components/ui/PaginationBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function AuditLogsPageClient() {
  const [data, setData] = useState<AuditLogsOverviewData>({
    series: [],
    logs: [],
  });
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [severityFilter, setSeverityFilter] = useState<
    "Semua" | "Info" | "Peringatan" | "Kritis"
  >("Semua");

  useEffect(() => {
    let active = true;
    fetchSuperadminAuditLogs({
      page,
      limit: 20,
      severity: severityFilter,
    })
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        setData(res.data);
        setPagination(res.data.pagination ?? null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [page, severityFilter]);

  const filtered = data.logs;

  const handleExportCsv = () => {
    exportRowsToCsv(
      "minutly-log-audit.csv",
      ["ID", "Aktor", "Aksi", "Target", "Alasan", "Tingkat", "Waktu"],
      filtered.map((l) => [
        l.id,
        l.actor,
        l.action,
        l.target,
        l.reason,
        l.severity,
        l.createdAt,
      ]),
    );
  };

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Log Audit"
        breadcrumb="Log Audit"
        primaryCtaLabel="Ekspor CSV"
        onPrimaryCtaClick={handleExportCsv}
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Aktivitas Keamanan &amp; Audit 7 Hari Terakhir (PostgreSQL)
          </h2>
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[...data.series]} barSize={20}>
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
                  contentStyle={{
                    fontSize: "12px",
                    borderRadius: "10px",
                    border: "1px solid #E5E7EB",
                  }}
                />
                <Bar
                  dataKey="info"
                  name="Info"
                  stackId="s"
                  fill="#1B4965"
                  radius={[0, 0, 4, 4]}
                />
                <Bar
                  dataKey="warning"
                  name="Peringatan"
                  stackId="s"
                  fill="#FBBF24"
                />
                <Bar
                  dataKey="critical"
                  name="Kritis"
                  stackId="s"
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
              Catatan Kronologis Aksi Sensitif
            </h2>
            <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1">
              {(["Semua", "Info", "Peringatan", "Kritis"] as const).map(
                (sv) => (
                  <button
                    key={sv}
                    type="button"
                    onClick={() => {
                      setSeverityFilter(sv);
                      setPage(1);
                    }}
                    className={`rounded-md px-2.5 py-1 text-xs font-bold cursor-pointer ${
                      severityFilter === sv
                        ? "bg-[#F26522] text-white"
                        : "text-gray-600 hover:bg-white"
                    }`}
                  >
                    {sv}
                  </button>
                ),
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-gray-400">
              Belum ada catatan audit untuk kategori ini.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-gray-100">
              {filtered.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3"
                >
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert
                      size={16}
                      className={`mt-0.5 shrink-0 ${
                        log.severity === "Kritis"
                          ? "text-rose-600"
                          : log.severity === "Peringatan"
                            ? "text-amber-600"
                            : "text-blue-600"
                      }`}
                    />
                    <div>
                      <p className="text-xs font-bold text-gray-900">
                        {log.action}{" "}
                        <span className="font-medium text-gray-500">
                          — {log.target}
                        </span>
                      </p>
                      <p className="text-[11px] text-gray-500">
                        Aktor: {log.actor} · Alasan: {log.reason}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-gray-400">
                    {log.createdAt}
                  </span>
                </div>
              ))}
            </div>
          )}

          <PaginationBar
            pagination={pagination}
            onPageChange={setPage}
            itemLabel="log audit"
          />
        </div>
      </div>
    </div>
  );
}
