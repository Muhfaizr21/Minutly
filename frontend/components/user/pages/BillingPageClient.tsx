"use client";

import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Crown,
  Download,
  Gauge,
} from "lucide-react";
import {
  Area,
  AreaChart,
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

  const remainingMinutes = Math.max(0, quotaLimitMinutes - quotaUsedMinutes);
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
      <UserPageHeader
        breadcrumb="Billing & Quota"
        title="Billing & Kuota Menit Transkripsi"
        description="Pantau konsumsi menit STT & LLM bulanan, tanggal reset kuota, perbandingan paket, serta riwayat pembayaran resmi."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-bold text-amber-800">
            <Crown size={14} className="text-[#F26522]" /> Paket Aktif:{" "}
            {activePlan.name}
          </span>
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
          label="Paket Langganan Aktif"
          value={activePlan.name}
          subtitle={activePlan.priceLabel}
          iconGradientClass="bg-gradient-to-br from-[#F26522] to-[#FF8A4C] shadow-orange-500/20"
          icon={<Crown size={20} />}
        />
        <UserStatCard
          label="Kuota Menit Terpakai"
          value={quotaUsedMinutes}
          unit="mnt"
          subtitle={`${quotaPct}% dari batas ${quotaLimitMinutes} mnt`}
          iconGradientClass="bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/20"
          icon={<Gauge size={20} />}
        />
        <UserStatCard
          label="Sisa Kuota Tersedia"
          value={remainingMinutes}
          unit="mnt"
          subtitle="Reset otomatis 01 Jan 2027"
          trendLabel="Tersedia"
          trendTone="positive"
          iconGradientClass="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20"
          icon={<Clock size={20} />}
        />
        <UserStatCard
          label="Retensi Audio Cloud"
          value={activePlan.retentionDays}
          unit="hari"
          subtitle={`Maks. ${activePlan.maxFileMinutes} mnt per unggahan`}
          iconGradientClass="bg-gradient-to-br from-violet-500 to-purple-600 shadow-purple-500/20"
          icon={<Calendar size={20} />}
        />
      </div>

      {/* Top Row: Quota Progress + Recharts Daily Quota Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-900">
                Kapasitas Kuota Bulan Ini
              </h2>
              <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-[#F26522]">
                {quotaPct}%
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-gray-900">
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
            <p className="mt-4 rounded-xl bg-gray-50 p-3 text-xs leading-relaxed text-gray-600">
              Reset kuota otomatis berikutnya pada{" "}
              <strong>01 Januari 2027</strong>. Teks notulen &amp; Action Items
              tetap tersimpan permanen meski file audio melewati masa retensi.
            </p>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-gray-900">
              Tren Pemakaian Menit Harian
            </h2>
            <p className="text-[11px] text-gray-500">
              Konsumsi pemrosesan Deepgram STT &amp; LLM per tanggal.
            </p>
          </div>
          <div className="h-[185px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={DAILY_QUOTA_BURN_SERIES.map((d) => ({
                  day: d.day,
                  Menit: d.minutes,
                }))}
                margin={{ top: 6, right: 12, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="quotaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F26522" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#F26522" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F1F5F9"
                />
                <XAxis
                  dataKey="day"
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
              className={`relative rounded-2xl border p-5 flex flex-col justify-between bg-white shadow-2xs ${
                isCurrent
                  ? "border-[#F26522] ring-2 ring-orange-100"
                  : "border-gray-200/80"
              }`}
            >
              {plan.id === "pro" ? (
                <span className="absolute -top-2.5 right-4 rounded-full bg-gradient-to-r from-[#F26522] to-[#FF7F3F] px-3 py-0.5 text-[10px] font-bold text-white shadow-xs">
                  Paling Populer
                </span>
              ) : null}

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
      <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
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
                <tr key={inv.id} className="hover:bg-orange-50/20">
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
