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
  Plus,
  Tag,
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
import { AdminModal } from "@/components/superadmin/AdminModal";
import { ChartTooltip } from "@/components/user/shared/ChartTooltip";
import { UserPageHeader } from "@/components/user/shared/UserPageHeader";
import { UserStatCard } from "@/components/user/shared/UserStatCard";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import { exportRowsToCsv } from "@/lib/csv-export";
import type { WorkspacePlanOption } from "@/types/user";

export function BillingPageClient() {
  const {
    activePlan,
    plans,
    quotaUsedMinutes,
    quotaLimitMinutes,
    dailyQuotaSeries,
    invoices,
    quotaRequests,
    changeWorkspacePlan,
    requestQuotaMinutes,
  } = useUserWorkspace();

  const [couponCode, setCouponCode] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [quotaModalOpen, setQuotaModalOpen] = useState(false);
  const [reqMinutes, setReqMinutes] = useState("150");
  const [reqReason, setReqReason] = useState("");

  const remainingMinutes = Math.max(0, quotaLimitMinutes - quotaUsedMinutes);
  const quotaPct = Math.min(
    100,
    Math.round((quotaUsedMinutes / Math.max(1, quotaLimitMinutes)) * 100),
  );

  const handlePlanChange = async (plan: WorkspacePlanOption) => {
    const ok = await changeWorkspacePlan(
      plan.id,
      couponCode.trim() || undefined,
    );
    if (ok) {
      setToastMsg(
        `Paket berhasil diperbarui ke ${plan.name} & tercatat di Rekap Keuangan.`,
      );
      setCouponCode("");
      window.setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const handleRequestQuota = async (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Number.parseInt(reqMinutes, 10);
    if (!Number.isFinite(mins) || mins <= 0 || !reqReason.trim()) return;
    const ok = await requestQuotaMinutes(mins, reqReason.trim());
    if (ok) {
      setQuotaModalOpen(false);
      setReqReason("");
      setToastMsg(
        `Permintaan tambahan +${mins} menit dikirim ke Superadmin.`,
      );
      window.setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const handleExportInvoices = () => {
    exportRowsToCsv(
      "minutly-riwayat-invoice.csv",
      ["Invoice ID", "Tanggal", "Paket", "Nominal", "Kanal", "Status"],
      invoices.map((inv) => [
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
        description="Pantau konsumsi menit STT & LLM bulanan, ubah paket langganan dengan kupon promo, atau ajukan tambahan kuota."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setQuotaModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-[#FFF5EE] px-3 py-2 text-xs font-bold text-[#F26522] hover:bg-orange-100/70 cursor-pointer"
            >
              <Plus size={14} /> Ajukan Tambahan Kuota
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-bold text-amber-800">
              <Crown size={14} className="text-[#F26522]" /> Paket Aktif:{" "}
              {activePlan.name}
            </span>
          </div>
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
          subtitle="Reset otomatis setiap bulan"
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
              Kebijakan retensi aktif paket Anda saat ini adalah{" "}
              <strong>{activePlan.retentionDays} hari</strong>. Teks notulen
              &amp; Action Items tetap tersimpan permanen meski file audio
              melewati masa retensi.
            </p>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-gray-900">
              Tren Pemakaian Menit Harian (7 Hari Terakhir)
            </h2>
            <p className="text-[11px] text-gray-500">
              Konsumsi pemrosesan rapat riil di PostgreSQL workspace Anda.
            </p>
          </div>
          <div className="h-[185px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={dailyQuotaSeries.map((d) => ({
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

      {/* Kode Kupon & Pilihan Paket Langganan */}
      <div className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-gray-700">
          <Tag size={15} className="text-[#F26522]" />
          <span>
            Punya kode kupon promo dari Minutly (mis. <strong>MINUTLY25</strong>)? Masukkan sebelum memilih paket:
          </span>
        </div>
        <input
          type="text"
          value={couponCode}
          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
          placeholder="KODE KUPON (opsional)"
          className="h-9 w-full sm:w-56 rounded-xl border border-gray-200 px-3 font-mono text-xs uppercase focus:border-[#F26522] focus:outline-none"
        />
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((plan) => {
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

      {/* Status Pengajuan Kuota Tambahan */}
      {quotaRequests.length > 0 ? (
        <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Status Pengajuan Tambahan Kuota
          </h2>
          <div className="divide-y divide-gray-100 text-xs">
            {quotaRequests.map((qr) => (
              <div
                key={qr.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div>
                  <p className="font-bold text-gray-900">
                    +{qr.requestedMinutes} Menit
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {qr.reason} · {qr.createdAt}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    qr.status === "approved"
                      ? "bg-emerald-50 text-emerald-700"
                      : qr.status === "rejected"
                        ? "bg-rose-50 text-rose-600"
                        : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {qr.status === "approved"
                    ? "Disetujui"
                    : qr.status === "rejected"
                      ? "Ditolak"
                      : "Menunggu Superadmin"}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Riwayat Invoice Riil */}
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
            disabled={invoices.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer disabled:opacity-50"
          >
            <Download size={13} /> Ekspor CSV
          </button>
        </div>

        {invoices.length === 0 ? (
          <p className="py-6 text-center text-xs text-gray-500">
            Belum ada transaksi pembayaran yang tercatat untuk workspace ini.
          </p>
        ) : (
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
                {invoices.map((inv) => (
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
        )}
      </section>

      <AdminModal
        isOpen={quotaModalOpen}
        title="Ajukan Tambahan Kuota Menit"
        description="Permintaan akan langsung masuk ke Persetujuan Tertunda Superadmin."
        onClose={() => setQuotaModalOpen(false)}
      >
        <form onSubmit={handleRequestQuota} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Tambahan Menit yang Diajukan
            </label>
            <input
              type="number"
              min={10}
              max={5000}
              required
              value={reqMinutes}
              onChange={(e) => setReqMinutes(e.target.value)}
              className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Alasan Kebutuhan Kuota
            </label>
            <textarea
              rows={2}
              required
              value={reqReason}
              onChange={(e) => setReqReason(e.target.value)}
              placeholder="cth. Banyak rapat sprint review dan kickoff klien pekan ini"
              className="w-full rounded-lg border border-gray-200 p-2.5 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setQuotaModalOpen(false)}
              className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#F26522] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Kirim Pengajuan
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
