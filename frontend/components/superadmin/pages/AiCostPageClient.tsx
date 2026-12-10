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
import { fetchSuperadminAiCost } from "@/lib/superadmin-api";
import { exportRowsToCsv } from "@/lib/csv-export";
import type { AiCostRow } from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function AiCostPageClient() {
  const [rows, setRows] = useState<readonly AiCostRow[]>([]);

  useEffect(() => {
    let active = true;
    fetchSuperadminAiCost()
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        setRows(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const chartData = rows.map((row) => ({
    name: row.workspace.split(" ")[0],
    apiCost: row.apiCostUsd,
    revenue: row.revenueUsd,
  }));

  const handleExportCsv = () => {
    exportRowsToCsv(
      "minutly-biaya-ai-per-workspace.csv",
      [
        "Workspace",
        "Paket",
        "Menit STT",
        "Token LLM (K)",
        "Biaya API (USD)",
        "Revenue (USD)",
        "Margin (USD)",
      ],
      rows.map((r) => [
        r.workspace,
        r.plan,
        r.sttMinutes,
        r.llmTokensK,
        r.apiCostUsd.toFixed(2),
        r.revenueUsd.toFixed(2),
        (r.revenueUsd - r.apiCostUsd).toFixed(2),
      ]),
    );
  };

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Biaya AI & Pemakaian"
        breadcrumb="Biaya AI & Pemakaian"
        primaryCtaLabel="Ekspor CSV"
        onPrimaryCtaClick={handleExportCsv}
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Perbandingan Revenue vs Biaya API (STT + LLM) per Tenant (USD)
          </h2>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={22}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F1F5F9"
                />
                <XAxis
                  dataKey="name"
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
                  dataKey="revenue"
                  name="Revenue ($)"
                  fill="#1B4965"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="apiCost"
                  name="Biaya API ($)"
                  fill="#F26522"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-4">
            Rincian Margin Keuntungan per Workspace (PostgreSQL)
          </h2>
          {rows.length === 0 ? (
            <p className="py-8 text-center text-xs text-gray-400">
              Belum ada pemakaian AI tercatat.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-[11px] font-bold uppercase text-gray-500">
                    <th className="pb-3">Workspace</th>
                    <th className="pb-3">Paket</th>
                    <th className="pb-3">Menit STT</th>
                    <th className="pb-3">Token LLM</th>
                    <th className="pb-3">Biaya API</th>
                    <th className="pb-3">Pendapatan</th>
                    <th className="pb-3 text-right">Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {rows.map((row) => {
                    const margin = row.revenueUsd - row.apiCostUsd;
                    return (
                      <tr key={row.id} className="hover:bg-gray-50/70">
                        <td className="py-3.5 font-bold text-gray-900">
                          {row.workspace}
                        </td>
                        <td className="py-3.5 text-gray-600">{row.plan}</td>
                        <td className="py-3.5 text-gray-700">
                          {row.sttMinutes} mnt
                        </td>
                        <td className="py-3.5 text-gray-700">
                          {row.llmTokensK}K tok
                        </td>
                        <td className="py-3.5 font-semibold text-rose-600">
                          ${row.apiCostUsd.toFixed(2)}
                        </td>
                        <td className="py-3.5 font-semibold text-gray-900">
                          ${row.revenueUsd.toFixed(2)}
                        </td>
                        <td
                          className={`py-3.5 text-right font-bold ${
                            margin >= 0 ? "text-emerald-700" : "text-rose-600"
                          }`}
                        >
                          {margin >= 0 ? "+" : ""}${margin.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
