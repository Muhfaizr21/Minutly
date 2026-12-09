"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Download,
  Landmark,
  Receipt,
  Search,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  EXPENSE_ALLOCATION_METRICS,
  FINANCE_CASHFLOW_BY_PERIOD,
  INITIAL_FINANCIAL_LEDGER,
  MARGIN_DRIVERS,
  PAYMENT_CHANNELS_METRICS,
  REVENUE_CONTRIBUTORS,
} from "@/lib/superadmin-data";
import { exportRowsToCsv } from "@/lib/csv-export";
import type { FinancePeriodKey, FinancialLedgerEntry } from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";
import { AdminModal } from "@/components/superadmin/AdminModal";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export function FinancePageClient() {
  const [period, setPeriod] = useState<FinancePeriodKey>("Bulanan");
  const [selectedContributorId, setSelectedContributorId] = useState<
    string | null
  >(null);
  const [ledger, setLedger] = useState<readonly FinancialLedgerEntry[]>(
    INITIAL_FINANCIAL_LEDGER,
  );
  const [typeFilter, setTypeFilter] = useState<
    "Semua" | "Pemasukan" | "Pengeluaran" | "Refund"
  >("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal Catat Jurnal Manual
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [entryType, setEntryType] =
    useState<FinancialLedgerEntry["entryType"]>("Pengeluaran");
  const [vendorOrWs, setVendorOrWs] = useState("");
  const [category, setCategory] = useState("Operasional Infrastruktur & n8n");
  const [channel, setChannel] = useState("Transfer Bank Manual");
  const [amountInput, setAmountInput] = useState("1500000");
  const [notes, setNotes] = useState("");

  const cashflowSeries = FINANCE_CASHFLOW_BY_PERIOD[period];
  const latestPoint = cashflowSeries[cashflowSeries.length - 1];
  const totalRevenue = cashflowSeries.reduce(
    (sum, p) => sum + p.pendapatanJuta,
    0,
  );
  const totalExpense = cashflowSeries.reduce(
    (sum, p) => sum + p.pengeluaranJuta,
    0,
  );
  const totalNet = totalRevenue - totalExpense;
  const marginPct =
    totalRevenue > 0 ? ((totalNet / totalRevenue) * 100).toFixed(1) : "0.0";

  const activeContributor = REVENUE_CONTRIBUTORS.find(
    (c) => c.id === selectedContributorId,
  );

  const filteredLedger = ledger.filter((row) => {
    const matchType = typeFilter === "Semua" || row.entryType === typeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      row.id.toLowerCase().includes(q) ||
      row.workspaceOrVendor.toLowerCase().includes(q) ||
      row.category.toLowerCase().includes(q);
    return matchType && matchSearch;
  });

  const handleVerifyPending = (id: string) => {
    setLedger((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, status: "Selesai" } : row,
      ),
    );
  };

  const handleAddLedgerEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const gross = Number.parseInt(amountInput, 10);
    if (!vendorOrWs.trim() || !Number.isFinite(gross) || gross <= 0) {
      return;
    }

    const tax = entryType === "Pemasukan" ? Math.round(gross * 0.11) : 0;
    const net = gross - tax;

    const newEntry: FinancialLedgerEntry = {
      id: `FIN-2026-${110 + ledger.length}`,
      entryType,
      workspaceOrVendor: vendorOrWs.trim(),
      category: category.trim(),
      paymentChannel: channel,
      grossAmountIdr: gross,
      taxIdr: tax,
      netAmountIdr: net,
      status: entryType === "Refund" ? "Refund" : "Selesai",
      recordedAt: "Baru saja",
      notes: notes.trim() || "Pencatatan manual oleh Superadmin",
    };

    setLedger((prev) => [newEntry, ...prev]);
    setVendorOrWs("");
    setNotes("");
    setEntryModalOpen(false);
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      `minutly-rekap-keuangan-${period.toLowerCase()}.csv`,
      [
        "ID Jurnal",
        "Jenis",
        "Workspace / Vendor",
        "Kategori",
        "Kanal Pembayaran",
        "Nominal Kotor (IDR)",
        "PPN 11% (IDR)",
        "Nominal Bersih (IDR)",
        "Status",
        "Waktu",
        "Catatan",
      ],
      filteredLedger.map((r) => [
        r.id,
        r.entryType,
        r.workspaceOrVendor,
        r.category,
        r.paymentChannel,
        r.grossAmountIdr,
        r.taxIdr,
        r.netAmountIdr,
        r.status,
        r.recordedAt,
        r.notes,
      ]),
    );
  };

  const kpiCards = [
    {
      label: `Pendapatan Kotor (${period})`,
      value: `Rp ${totalRevenue.toFixed(1)} jt`,
      sub: `Periode berjalan terakhir: Rp ${latestPoint.pendapatanJuta.toFixed(1)} jt`,
      delta: "+19.4%",
      positive: true,
      iconBg: "bg-[#F26522]",
      icon: Wallet,
    },
    {
      label: `Total Pengeluaran (${period})`,
      value: `Rp ${totalExpense.toFixed(1)} jt`,
      sub: "API STT, LLM, R2 Storage & Worker n8n",
      delta: "-4.2%",
      positive: true,
      iconBg: "bg-[#1B4965]",
      icon: Coins,
    },
    {
      label: `Laba Bersih & Margin`,
      value: `Rp ${totalNet.toFixed(1)} jt`,
      sub: `Net profit margin ${marginPct}%`,
      delta: "+22.1%",
      positive: true,
      iconBg: "bg-[#10B981]",
      icon: TrendingUp,
    },
    {
      label: `Kewajiban PPN 11% & Refund`,
      value: `Rp ${latestPoint.pajakJuta.toFixed(1)} jt`,
      sub: "Dana refund / tertunda: Rp 2,1 jt",
      delta: "Terekonsiliasi",
      positive: true,
      iconBg: "bg-[#7C3AED]",
      icon: Receipt,
    },
  ] as const;

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Rekap Keuangan Platform"
        breadcrumb="Rekap Keuangan"
        primaryCtaLabel="Catat Jurnal"
        onPrimaryCtaClick={() => setEntryModalOpen(true)}
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-10 pt-2">
        {/* 4 Executive Financial KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpiCards.map((k) => {
            const Icon = k.icon;
            return (
              <div
                key={k.label}
                className={`${CARD} flex flex-col justify-between gap-3`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-gray-600">
                    {k.label}
                  </span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white ${k.iconBg}`}
                  >
                    <Icon size={15} />
                  </span>
                </div>

                <div>
                  <p className="text-2xl font-extrabold text-gray-900">
                    {k.value}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-gray-400 truncate">
                      {k.sub}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      {k.delta}
                      {k.positive ? (
                        <ArrowUpRight size={11} />
                      ) : (
                        <ArrowDownRight size={11} />
                      )}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Row 2: Dynamic Cashflow ComposedChart + Revenue Contributors Donut */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Cashflow & Net Profit Timeline */}
          <div className={`${CARD} xl:col-span-8`}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-sm font-bold text-gray-900">
                  Arus Kas, Pengeluaran &amp; Laba Bersih (Juta IDR)
                </h2>
                <p className="text-[11px] text-gray-500">
                  Arahkan kursor pada grafik untuk melihat rincian pendapatan,
                  biaya API, pajak, dan laba bersih per titik waktu.
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1">
                {(
                  ["Mingguan", "Bulanan", "Kuartalan", "Tahunan"] as const
                ).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriod(p)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-colors ${
                      period === p
                        ? "bg-[#F26522] text-white"
                        : "text-gray-600 hover:bg-white"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={[...cashflowSeries]}
                  margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#F1F5F9"
                  />
                  <XAxis
                    dataKey="label"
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
                    formatter={(val, name) => [
                      `Rp ${Number(val ?? 0).toFixed(1)} jt`,
                      String(name),
                    ]}
                    contentStyle={{
                      fontSize: "12px",
                      borderRadius: "10px",
                      border: "1px solid #E5E7EB",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pendapatanJuta"
                    name="Pendapatan Kotor"
                    fill="#F26522"
                    fillOpacity={0.14}
                    stroke="#F26522"
                    strokeWidth={2.5}
                  />
                  <Bar
                    dataKey="pengeluaranJuta"
                    name="Total Pengeluaran"
                    barSize={18}
                    fill="#1B4965"
                    radius={[4, 4, 0, 0]}
                  />
                  <Line
                    type="monotone"
                    dataKey="labaBersihJuta"
                    name="Laba Bersih"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: "#10B981" }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Interactive Revenue Contributor Donut */}
          <div className={`${CARD} xl:col-span-4 flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-gray-900">
                  Kontributor Pendapatan Utama
                </h2>
                {selectedContributorId ? (
                  <button
                    type="button"
                    onClick={() => setSelectedContributorId(null)}
                    className="text-[11px] font-bold text-[#F26522] cursor-pointer"
                  >
                    Reset
                  </button>
                ) : null}
              </div>
              <p className="text-[11px] text-gray-500 mb-2">
                Klik segmen grafik untuk menyorot sumber pemasukan
              </p>
            </div>

            <div className="relative h-[165px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[...REVENUE_CONTRIBUTORS]}
                    dataKey="amountJuta"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={72}
                    paddingAngle={3}
                    onClick={(_, index) => {
                      const clicked = REVENUE_CONTRIBUTORS[index];
                      if (!clicked) return;
                      setSelectedContributorId((prev) =>
                        prev === clicked.id ? null : clicked.id,
                      );
                    }}
                  >
                    {REVENUE_CONTRIBUTORS.map((item) => (
                      <Cell
                        key={item.id}
                        fill={item.color}
                        opacity={
                          !selectedContributorId ||
                          selectedContributorId === item.id
                            ? 1
                            : 0.3
                        }
                        className="cursor-pointer"
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => [
                      `Rp ${Number(val ?? 0).toFixed(1)} jt`,
                      "Kontribusi",
                    ]}
                    contentStyle={{
                      fontSize: "12px",
                      borderRadius: "10px",
                      border: "1px solid #E5E7EB",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-semibold text-gray-400">
                  {activeContributor ? activeContributor.name.split(" ")[1] : "Total"}
                </span>
                <span className="text-sm font-extrabold text-gray-900">
                  Rp{" "}
                  {(activeContributor
                    ? activeContributor.amountJuta
                    : 194.8
                  ).toFixed(1)}
                  jt
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-gray-100 pt-3">
              {REVENUE_CONTRIBUTORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    setSelectedContributorId((prev) =>
                      prev === c.id ? null : c.id,
                    )
                  }
                  className={`flex items-center justify-between rounded-md px-2 py-1 text-left text-xs transition-colors cursor-pointer ${
                    selectedContributorId === c.id
                      ? "bg-orange-50"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      style={{ backgroundColor: c.color }}
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                    />
                    <span className="font-semibold text-gray-700 truncate">
                      {c.name}
                    </span>
                  </span>
                  <span className="font-bold text-gray-900 shrink-0">
                    {c.sharePercent}% (Rp {c.amountJuta}jt)
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 3: Payment Channels + Expense Breakdown + Margin Drivers */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Payment Gateway Channels */}
          <div className={CARD}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-gray-900">
                Kanal Masuk Pembayaran
              </h2>
              <Landmark size={15} className="text-gray-400" />
            </div>

            <div className="h-[160px] w-full mb-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={[...PAYMENT_CHANNELS_METRICS]}
                  margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
                  barSize={14}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="channel"
                    width={120}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10.5, fill: "#4B5563" }}
                  />
                  <Tooltip
                    formatter={(v) => [`Rp ${String(v ?? 0)} jt`, "Volume"]}
                    contentStyle={{
                      fontSize: "11px",
                      borderRadius: "8px",
                      border: "1px solid #E5E7EB",
                    }}
                  />
                  <Bar
                    dataKey="volumeJuta"
                    fill="#1B4965"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="divide-y divide-gray-100 text-[11px]">
              {PAYMENT_CHANNELS_METRICS.map((ch) => (
                <div
                  key={ch.channel}
                  className="flex items-center justify-between py-1.5"
                >
                  <span className="text-gray-600 truncate pr-2">
                    {ch.channel}
                  </span>
                  <span className="font-bold text-gray-900 shrink-0">
                    {ch.transactions} trx · Fee {ch.feePercent}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Expense Allocation Breakdown */}
          <div className={CARD}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-gray-900">
                Alokasi Pos Pengeluaran
              </h2>
              <span className="text-xs font-bold text-rose-600">
                Rp 39,4 jt
              </span>
            </div>

            <div className="h-[160px] w-full mb-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={[...EXPENSE_ALLOCATION_METRICS]}
                  margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
                  barSize={14}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={124}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10.5, fill: "#4B5563" }}
                  />
                  <Tooltip
                    formatter={(v) => [`Rp ${String(v ?? 0)} jt`, "Beban"]}
                    contentStyle={{
                      fontSize: "11px",
                      borderRadius: "8px",
                      border: "1px solid #E5E7EB",
                    }}
                  />
                  <Bar
                    dataKey="amountJuta"
                    fill="#F26522"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="divide-y divide-gray-100 text-[11px]">
              {EXPENSE_ALLOCATION_METRICS.map((ex) => (
                <div
                  key={ex.category}
                  className="flex items-center justify-between py-1.5"
                >
                  <span className="text-gray-600 truncate pr-2">
                    {ex.category}
                  </span>
                  <span className="font-bold text-gray-900 shrink-0">
                    {ex.sharePercent}% (Rp {ex.amountJuta}jt)
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Margin Variance Drivers & Actions */}
          <div className={CARD}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-gray-900">
                Faktor Penggerak Margin &amp; Tindak Lanjut
              </h2>
            </div>

            <div className="flex flex-col gap-2.5">
              {MARGIN_DRIVERS.map((drv) => (
                <div
                  key={drv.id}
                  className="rounded-lg border border-gray-200 p-3 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-gray-900">
                      {drv.title}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        drv.isPositive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-600"
                      }`}
                    >
                      {drv.impactLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 leading-relaxed">
                    {drv.detail}
                  </p>
                  <div className="pt-1">
                    <Link
                      href={drv.actionHref}
                      className="text-[11px] font-bold text-[#F26522] hover:underline"
                    >
                      {drv.actionLabel} →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 4: Interactive Financial Ledger & Reconciliation */}
        <div className={CARD}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                Buku Besar Transaksi &amp; Rekonsiliasi Keuangan
              </h2>
              <p className="text-[11px] text-gray-500">
                Seluruh mutasi pemasukan langganan, pembayaran tagihan API, dan
                pengembalian dana
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-[220px]">
                <Search
                  size={13}
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari jurnal, tenant, vendor..."
                  className="h-8 w-full rounded-lg border border-gray-200 pl-8 pr-2.5 text-xs focus:border-[#F26522] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-0.5">
                {(
                  ["Semua", "Pemasukan", "Pengeluaran", "Refund"] as const
                ).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className={`rounded-md px-2 py-1 text-[11px] font-bold cursor-pointer ${
                      typeFilter === t
                        ? "bg-[#F26522] text-white"
                        : "text-gray-600 hover:bg-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                <Download size={13} /> Ekspor Rekap CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-[11px] font-bold uppercase text-gray-500">
                  <th className="pb-3 pr-3">ID Jurnal</th>
                  <th className="pb-3 px-2">Jenis</th>
                  <th className="pb-3 px-2">Workspace / Vendor</th>
                  <th className="pb-3 px-2">Kanal</th>
                  <th className="pb-3 px-2 text-right">Kotor</th>
                  <th className="pb-3 px-2 text-right">PPN 11%</th>
                  <th className="pb-3 px-2 text-right">Bersih</th>
                  <th className="pb-3 pl-2 text-right">Status &amp; Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredLedger.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50/70">
                    <td className="py-3.5 pr-3 font-mono font-bold text-gray-900">
                      {row.id}
                      <p className="font-sans text-[10px] font-normal text-gray-400">
                        {row.recordedAt}
                      </p>
                    </td>
                    <td className="py-3.5 px-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          row.entryType === "Pemasukan"
                            ? "bg-emerald-50 text-emerald-700"
                            : row.entryType === "Pengeluaran"
                              ? "bg-orange-50 text-[#F26522]"
                              : "bg-rose-50 text-rose-600"
                        }`}
                      >
                        {row.entryType}
                      </span>
                    </td>
                    <td className="py-3.5 px-2">
                      <p className="font-bold text-gray-900">
                        {row.workspaceOrVendor}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {row.category} · {row.notes}
                      </p>
                    </td>
                    <td className="py-3.5 px-2 text-gray-600">
                      {row.paymentChannel}
                    </td>
                    <td className="py-3.5 px-2 text-right font-semibold text-gray-800">
                      {formatRupiah(row.grossAmountIdr)}
                    </td>
                    <td className="py-3.5 px-2 text-right text-gray-500">
                      {row.taxIdr > 0 ? formatRupiah(row.taxIdr) : "—"}
                    </td>
                    <td
                      className={`py-3.5 px-2 text-right font-extrabold ${
                        row.entryType === "Pemasukan"
                          ? "text-emerald-700"
                          : "text-rose-600"
                      }`}
                    >
                      {row.entryType === "Pemasukan" ? "+" : "-"}
                      {formatRupiah(row.netAmountIdr)}
                    </td>
                    <td className="py-3.5 pl-2 text-right">
                      {row.status === "Tertunda" ? (
                        <button
                          type="button"
                          onClick={() => handleVerifyPending(row.id)}
                          className="inline-flex items-center gap-1 rounded-md bg-[#F26522] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#dc5618] cursor-pointer"
                        >
                          <CheckCircle2 size={11} /> Verifikasi
                        </button>
                      ) : (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            row.status === "Selesai"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-600"
                          }`}
                        >
                          {row.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Pencatatan Jurnal Keuangan Manual */}
      <AdminModal
        isOpen={entryModalOpen}
        title="Catat Jurnal Keuangan Baru"
        description="Tambahkan entri pemasukan manual, biaya operasional, atau pengembalian dana."
        onClose={() => setEntryModalOpen(false)}
      >
        <form onSubmit={handleAddLedgerEntry} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Jenis Mutasi
              </label>
              <select
                value={entryType}
                onChange={(e) =>
                  setEntryType(
                    e.target.value as FinancialLedgerEntry["entryType"],
                  )
                }
                className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-xs"
              >
                <option value="Pemasukan">Pemasukan</option>
                <option value="Pengeluaran">Pengeluaran</option>
                <option value="Refund">Refund</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Kanal Pembayaran
              </label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-xs"
              >
                <option value="Transfer Bank Manual">
                  Transfer Bank Manual
                </option>
                <option value="Virtual Account (Midtrans)">
                  Virtual Account (Midtrans)
                </option>
                <option value="QRIS Instan (Xendit)">
                  QRIS Instan (Xendit)
                </option>
                <option value="Kartu Korporat">Kartu Korporat</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Nama Workspace / Vendor
            </label>
            <input
              type="text"
              required
              placeholder="cth. Tagihan Cloudflare R2 Storage"
              value={vendorOrWs}
              onChange={(e) => setVendorOrWs(e.target.value)}
              className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Pos / Kategori
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Nominal Kotor (IDR)
              </label>
              <input
                type="number"
                min={1000}
                required
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Catatan
            </label>
            <input
              type="text"
              placeholder="Keterangan singkat transaksi"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEntryModalOpen(false)}
              className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#F26522] px-4 py-2 text-xs font-bold text-white hover:bg-[#dc5618] cursor-pointer"
            >
              Simpan ke Buku Besar
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
