"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { RefreshCw, Tag } from "lucide-react";
import {
  createSuperadminCoupon,
  fetchSuperadminPlansOverview,
  increasePlanMinutes,
  toggleSuperadminCoupon,
  type MrrSeriesPoint,
} from "@/lib/api-client";
import type {
  CouponItem,
  PlanConfigItem,
  TransactionLogItem,
} from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";
import { AdminModal } from "@/components/superadmin/AdminModal";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function PlansPageClient() {
  const [plans, setPlans] = useState<readonly PlanConfigItem[]>([]);
  const [coupons, setCoupons] = useState<readonly CouponItem[]>([]);
  const [mrrSeries, setMrrSeries] = useState<readonly MrrSeriesPoint[]>([]);
  const [transactions, setTransactions] = useState<readonly TransactionLogItem[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [newDiscount, setNewDiscount] = useState("25");
  const [couponError, setCouponError] = useState("");

  const loadPlansData = useCallback(async () => {
    setApiError(null);
    try {
      const res = await fetchSuperadminPlansOverview();
      if (!res.success || !res.data) {
        setApiError(res.error ?? "Gagal memuat data paket dari server.");
        return;
      }
      setPlans(res.data.plans);
      setCoupons(res.data.coupons);
      setMrrSeries(res.data.mrrSeries);
      setTransactions(res.data.transactions);
    } catch {
      setApiError(
        "Tidak dapat terhubung ke backend Golang (http://localhost:8080).",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchSuperadminPlansOverview()
      .then((res) => {
        if (!active) return;
        if (!res.success || !res.data) {
          setApiError(res.error ?? "Gagal memuat data paket dari server.");
          return;
        }
        setPlans(res.data.plans);
        setCoupons(res.data.coupons);
        setMrrSeries(res.data.mrrSeries);
        setTransactions(res.data.transactions);
        setApiError(null);
      })
      .catch(() => {
        if (active) {
          setApiError(
            "Tidak dapat terhubung ke backend Golang (http://localhost:8080).",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleIncreaseMinutes = async (id: string) => {
    try {
      const res = await increasePlanMinutes(id, 60);
      if (!res.success) {
        setApiError(res.error ?? "Gagal memperbarui batas menit paket.");
        return;
      }
      await loadPlansData();
    } catch {
      setApiError("Gagal menghubungi server backend Golang.");
    }
  };

  const handleToggleCoupon = async (id: string) => {
    try {
      const res = await toggleSuperadminCoupon(id);
      if (!res.success) {
        setApiError(res.error ?? "Gagal memperbarui status kupon.");
        return;
      }
      await loadPlansData();
    } catch {
      setApiError("Gagal menghubungi server backend Golang.");
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = newCode.trim().toUpperCase();
    if (cleanCode.length < 3) {
      setCouponError("Kode kupon minimal 3 karakter.");
      return;
    }

    const discount = Math.min(
      100,
      Math.max(1, Number.parseInt(newDiscount, 10) || 25),
    );
    setCouponError("");

    try {
      const res = await createSuperadminCoupon(cleanCode, discount, 200);
      if (!res.success) {
        setCouponError(res.error ?? "Gagal membuat kupon baru.");
        return;
      }
      setNewCode("");
      setCouponModalOpen(false);
      await loadPlansData();
    } catch {
      setCouponError("Gagal menghubungi server backend Golang.");
    }
  };

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Paket & Langganan"
        breadcrumb="Paket & Langganan"
        primaryCtaLabel="Tambah Kupon"
        onPrimaryCtaClick={() => {
          setCouponError("");
          setCouponModalOpen(true);
        }}
      />

      {apiError ? (
        <div className="mx-4 sm:mx-6 mt-2 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800">
          <span>{apiError}</span>
          <button
            type="button"
            onClick={() => void loadPlansData()}
            className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-rose-700 border border-rose-200 cursor-pointer"
          >
            <RefreshCw size={12} /> Muat Ulang
          </button>
        </div>
      ) : null}

      {loading && plans.length === 0 ? (
        <div className="mx-4 sm:mx-6 mt-4 rounded-xl border border-gray-200 bg-white p-8 text-center text-xs text-gray-500">
          Memuat data paket dan transaksi dari PostgreSQL...
        </div>
      ) : null}

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <div key={plan.id} className={CARD}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-base font-bold text-gray-900">
                  Paket {plan.name}
                </span>
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-[#F26522]">
                  {plan.activeTenants} tenant
                </span>
              </div>
              <p className="text-2xl font-extrabold text-gray-900 mb-3">
                Rp {plan.priceIdr.toLocaleString("id-ID")}
                <span className="text-xs font-medium text-gray-400">
                  {" "}
                  /bulan
                </span>
              </p>
              <ul className="space-y-1.5 text-xs text-gray-600 border-t border-gray-100 pt-3 mb-4">
                <li>Kuota bulanan: {plan.monthlyMinutes} menit</li>
                <li>Maks durasi file: {plan.maxFileMinutes} menit</li>
                <li>Retensi file audio: {plan.retentionDays} hari</li>
                <li>
                  Integrasi n8n:{" "}
                  <strong className="text-gray-900">
                    {plan.integrationsAllowed ? "Aktif" : "Terkunci"}
                  </strong>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => void handleIncreaseMinutes(plan.id)}
                className="w-full rounded-lg border border-gray-200 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                +60 Menit Batas Paket
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className={`${CARD} xl:col-span-7`}>
            <h2 className="text-sm font-bold text-gray-900 mb-4">
              Pertumbuhan MRR vs Biaya Operasional (Juta IDR)
            </h2>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[...mrrSeries]}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#F1F5F9"
                  />
                  <XAxis
                    dataKey="month"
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
                  <Area
                    type="monotone"
                    dataKey="mrr"
                    name="MRR (Juta Rp)"
                    stroke="#F26522"
                    fill="#F26522"
                    fillOpacity={0.16}
                    strokeWidth={2.5}
                  />
                  <Area
                    type="monotone"
                    dataKey="cost"
                    name="Biaya AI (Juta Rp)"
                    stroke="#1B4965"
                    fill="#1B4965"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={`${CARD} xl:col-span-5`}>
            <h2 className="text-sm font-bold text-gray-900 mb-3">
              Manajer Kupon &amp; Promo
            </h2>
            <div className="flex flex-col divide-y divide-gray-100">
              {coupons.map((cp) => (
                <div
                  key={cp.id}
                  className="flex items-center justify-between py-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-[#F26522]">
                      <Tag size={15} />
                    </span>
                    <div>
                      <p className="font-mono font-bold text-gray-900">
                        {cp.code} · Diskon {cp.discountPercent}%
                      </p>
                      <p className="text-[11px] text-gray-500">
                        Dipakai {cp.usedCount} / {cp.maxUses}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleToggleCoupon(cp.id)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                      cp.status === "Aktif"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {cp.status}
                  </button>
                </div>
              ))}
              {!loading && coupons.length === 0 ? (
                <p className="py-6 text-center text-xs text-gray-400">
                  Belum ada kupon promo tersimpan di PostgreSQL.
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Riwayat Transaksi Pembayaran
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-[11px] font-bold uppercase text-gray-500">
                  <th className="pb-2.5">Faktur</th>
                  <th className="pb-2.5">Workspace</th>
                  <th className="pb-2.5">Paket</th>
                  <th className="pb-2.5">Nominal</th>
                  <th className="pb-2.5">Tanggal</th>
                  <th className="pb-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-3 font-bold text-gray-900">{tx.id}</td>
                    <td className="py-3 text-gray-700">{tx.workspace}</td>
                    <td className="py-3 text-gray-600">{tx.plan}</td>
                    <td className="py-3 font-semibold text-gray-900">
                      {tx.amount}
                    </td>
                    <td className="py-3 text-gray-500">{tx.date}</td>
                    <td className="py-3 text-right">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          tx.status === "Lunas"
                            ? "bg-emerald-50 text-emerald-700"
                            : tx.status === "Menunggu"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-rose-50 text-rose-600"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {!loading && transactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-6 text-center text-xs text-gray-400"
                    >
                      Belum ada transaksi pembayaran tercatat di database.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <AdminModal
        isOpen={couponModalOpen}
        title="Buat Kode Kupon Promo Baru"
        description="Kupon dapat digunakan langsung saat upgrade paket Pro atau Team."
        onClose={() => setCouponModalOpen(false)}
      >
        <form onSubmit={handleCreateCoupon} className="flex flex-col gap-3.5">
          <div>
            <label
              htmlFor="coupon-code"
              className="block text-xs font-bold text-gray-700 mb-1"
            >
              Kode Kupon
            </label>
            <input
              id="coupon-code"
              type="text"
              placeholder="cth. HEMAT40"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs uppercase focus:border-[#F26522] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="coupon-pct"
              className="block text-xs font-bold text-gray-700 mb-1"
            >
              Persentase Diskon (%)
            </label>
            <input
              id="coupon-pct"
              type="number"
              min={5}
              max={100}
              value={newDiscount}
              onChange={(e) => setNewDiscount(e.target.value)}
              className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs focus:border-[#F26522] focus:outline-none"
            />
          </div>
          {couponError ? (
            <p className="text-xs font-semibold text-rose-600">{couponError}</p>
          ) : null}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCouponModalOpen(false)}
              className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#F26522] px-4 py-2 text-xs font-bold text-white hover:bg-[#dc5618] cursor-pointer"
            >
              Simpan Kupon
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
