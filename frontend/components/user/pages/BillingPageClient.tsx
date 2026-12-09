"use client";

import React, { useState } from "react";
import { CheckCircle2, CreditCard, Crown, Download } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import { exportRowsToCsv } from "@/lib/csv-export";
import {
  DAILY_QUOTA_BURN_SERIES,
  INITIAL_INVOICES,
  WORKSPACE_PLANS,
} from "@/lib/user-data";
import type { WorkspacePlanOption } from "@/types/user";

export function BillingPageClient() {
  const {
    activePlan,
    quotaUsedMinutes,
    quotaLimitMinutes,
    changeWorkspacePlan,
  } = useUserWorkspace();

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const quotaPct = Math.min(
    100,
    Math.round((quotaUsedMinutes / Math.max(1, quotaLimitMinutes)) * 100),
  );

  const handlePlanChange = (plan: WorkspacePlanOption) => {
    changeWorkspacePlan(plan.id);
    setToastMsg(`Paket berhasil diperbarui ke ${plan.name}.`);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const handleExportInvoices = () => {
    exportRowsToCsv(
      "minutly-riwayat-invoice.csv",
      ["Invoice ID", "Tanggal", "Paket", "Nominal", "Kanal", "Status"],
      INITIAL_INVOICES.map((inv) => [
        inv.id,
        inv.date,
        inv.planName,
        inv.amountIdr,
        inv.channel,
        inv.status,
      ]),
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Billing &amp; Kuota Menit Transkripsi
          </h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Pantau konsumsi menit AI bulanan, tanggal reset kuota, pilihan
            paket langganan, dan riwayat invoice.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-bold text-amber-800">
          <Crown size={14} className="text-[#F26522]" /> Paket Aktif:{" "}
          {activePlan.name}
        </span>
      </div>

      {toastMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} /> {toastMsg}
        </div>
      ) : null}

      {/* Top Row: Quota Progress + Recharts Daily Quota Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-900">
                Pemakaian Kuota Bulan Ini
              </h2>
              <span className="text-xs font-bold text-[#F26522]">
                {quotaPct}%
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {quotaUsedMinutes}{" "}
              <span className="text-sm font-medium text-gray-500">
                / {quotaLimitMinutes} menit
              </span>
            </p>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F26522] to-amber-500 transition-all duration-300"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-gray-500">
              Reset kuota otomatis berikutnya: <strong>01 Januari 2027</strong>{" "}
              (Maks. {activePlan.maxFileMinutes} mnt/file · Retensi audio{" "}
              {activePlan.retentionDays} hari).
            </p>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs">
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Tren Pemakaian Menit Harian
          </h2>
          <div className="h-[175px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={[...DAILY_QUOTA_BURN_SERIES]}
                margin={{ top: 5, right: 12, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="quotaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F26522" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#F26522" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [`${String(value)} menit`, "Terpakai"]}
                />
                <Area
                  type="monotone"
                  dataKey="minutes"
                  stroke="#F26522"
                  strokeWidth={2.5}
                  fill="url(#quotaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Pilihan Paket Langganan */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {WORKSPACE_PLANS.map((plan) => {
          const isCurrent = plan.id === activePlan.id;
          return (
            <div
              key={plan.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between bg-white shadow-2xs ${
                isCurrent ? "border-[#F26522] ring-2 ring-orange-100" : "border-gray-200/70"
              }`}
            >
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {plan.name}
                </h3>
                <p className="mt-1 text-xl font-bold text-[#F26522]">
                  {plan.priceLabel}
                </p>
                <ul className="mt-4 space-y-2 text-xs text-gray-600">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2
                        size={14}
                        className="mt-0.5 shrink-0 text-emerald-500"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() => handlePlanChange(plan)}
                className={`mt-5 w-full rounded-xl py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isCurrent
                    ? "bg-orange-50 text-[#F26522] cursor-default"
                    : "bg-[#F26522] text-white hover:bg-[#DD5718]"
                }`}
              >
                {isCurrent ? "Paket Aktif Saat Ini" : `Pilih ${plan.name}`}
              </button>
            </div>
          );
        })}
      </section>

      {/* Riwayat Invoice */}
      <section className="rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <CreditCard size={16} className="text-[#F26522]" />
            <h2 className="text-sm font-bold text-gray-900">
              Riwayat Pembayaran &amp; Invoice
            </h2>
          </div>
          <button
            type="button"
            onClick={handleExportInvoices}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            <Download size={13} /> Ekspor CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-[11px] font-bold text-gray-500 uppercase">
                <th className="py-2.5 pr-3">No. Invoice</th>
                <th className="py-2.5 pr-3">Tanggal</th>
                <th className="py-2.5 pr-3">Paket</th>
                <th className="py-2.5 pr-3">Metode</th>
                <th className="py-2.5 pr-3">Nominal (incl. PPN)</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {INITIAL_INVOICES.map((inv) => (
                <tr key={inv.id}>
                  <td className="py-3 pr-3 font-mono font-semibold text-gray-900">
                    {inv.id}
                  </td>
                  <td className="py-3 pr-3 text-gray-600">{inv.date}</td>
                  <td className="py-3 pr-3 font-semibold text-gray-800">
                    {inv.planName}
                  </td>
                  <td className="py-3 pr-3 text-gray-600">{inv.channel}</td>
                  <td className="py-3 pr-3 font-bold text-gray-900">
                    {inv.amountIdr}
                  </td>
                  <td className="py-3 text-right">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
