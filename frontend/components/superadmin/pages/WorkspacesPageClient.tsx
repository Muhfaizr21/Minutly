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
import { AlertTriangle, Ban, Plus, RefreshCw, Search } from "lucide-react";
import {
  adjustWorkspaceQuota,
  fetchSuperadminWorkspaces,
  toggleWorkspaceSuspend,
  type PaginationMeta,
} from "@/lib/api-client";
import type { TenantWorkspace } from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";
import { AdminModal } from "@/components/superadmin/AdminModal";
import { PaginationBar } from "@/components/ui/PaginationBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function WorkspacesPageClient() {
  const [workspaces, setWorkspaces] = useState<readonly TenantWorkspace[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState<"Semua" | "Free" | "Pro" | "Team">(
    "Semua",
  );

  // Modal Tambah Kuota Manual + Alasan Wajib
  const [quotaModalWs, setQuotaModalWs] = useState<TenantWorkspace | null>(null);
  const [bonusMinutes, setBonusMinutes] = useState("100");
  const [adjustReason, setAdjustReason] = useState("");
  const [modalError, setModalError] = useState("");

  const loadWorkspaces = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetchSuperadminWorkspaces({
        page,
        limit: 20,
        q: search,
        plan: planFilter,
      });
      if (!res.success || !res.data) {
        setApiError(res.error ?? "Gagal memuat data workspace dari server.");
        return;
      }
      setWorkspaces(res.data.items);
      setPagination(res.data.pagination);
    } catch {
      setApiError(
        "Tidak dapat terhubung ke backend Golang (http://localhost:8080).",
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, planFilter]);

  useEffect(() => {
    let active = true;
    fetchSuperadminWorkspaces({
      page,
      limit: 20,
      q: search,
      plan: planFilter,
    })
      .then((res) => {
        if (!active) return;
        if (!res.success || !res.data) {
          setApiError(res.error ?? "Gagal memuat data workspace dari server.");
          return;
        }
        setWorkspaces(res.data.items);
        setPagination(res.data.pagination);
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
  }, [page, search, planFilter]);

  const filtered = workspaces;

  const handleOpenQuotaModal = (ws: TenantWorkspace) => {
    setQuotaModalWs(ws);
    setBonusMinutes("100");
    setAdjustReason("");
    setModalError("");
  };

  const handleSubmitQuota = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotaModalWs) return;
    const parsed = Number.parseInt(bonusMinutes, 10);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setModalError("Jumlah menit bonus harus lebih dari 0.");
      return;
    }
    if (!adjustReason.trim()) {
      setModalError("Alasan penyesuaian kuota wajib diisi untuk Log Audit.");
      return;
    }

    try {
      const res = await adjustWorkspaceQuota(
        quotaModalWs.id,
        parsed,
        adjustReason.trim(),
      );
      if (!res.success) {
        setModalError(res.error ?? "Gagal menambah kuota.");
        return;
      }
      setQuotaModalWs(null);
      await loadWorkspaces();
    } catch {
      setModalError("Gagal menghubungi server backend Golang.");
    }
  };

  const handleToggleSuspend = async (id: string) => {
    try {
      const res = await toggleWorkspaceSuspend(id);
      if (res.success) {
        await loadWorkspaces();
      } else {
        setApiError(res.error ?? "Gagal mengubah status workspace.");
      }
    } catch {
      setApiError("Gagal menghubungi server backend Golang.");
    }
  };

  const chartData = workspaces.map((ws) => ({
    name: ws.initials,
    used: ws.usedMinutes,
    limit: ws.limitMinutes,
  }));

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Workspace & Pengguna"
        breadcrumb="Workspace & Pengguna"
        primaryCtaLabel="Tambah Kuota Manual"
        onPrimaryCtaClick={() => {
          if (workspaces[0]) handleOpenQuotaModal(workspaces[0]);
        }}
      />

      {apiError ? (
        <div className="mx-4 sm:mx-6 mt-2 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800">
          <span>{apiError}</span>
          <button
            type="button"
            onClick={() => void loadWorkspaces()}
            className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-rose-700 border border-rose-200 cursor-pointer"
          >
            <RefreshCw size={12} /> Muat Ulang
          </button>
        </div>
      ) : null}

      {loading && workspaces.length === 0 ? (
        <div className="mx-4 sm:mx-6 mt-4 rounded-xl border border-gray-200 bg-white p-8 text-center text-xs text-gray-500">
          Memuat data workspace dari PostgreSQL...
        </div>
      ) : null}

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div
            className={`${CARD} lg:col-span-4 flex flex-col justify-between gap-3`}
          >
            <div>
              <p className="text-xs font-semibold text-gray-500">
                Total Tenant Aktif
              </p>
              <p className="mt-1 text-3xl font-extrabold text-gray-900">
                {workspaces.filter((w) => w.status === "Aktif").length} /{" "}
                {workspaces.length}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-gray-100 pt-3 text-xs">
              <div>
                <span className="text-gray-400">Ditangguhkan</span>
                <p className="font-bold text-rose-600 text-base">
                  {workspaces.filter((w) => w.status === "Ditangguhkan").length}
                </p>
              </div>
              <div>
                <span className="text-gray-400">Error Job Aktif</span>
                <p className="font-bold text-amber-600 text-base">
                  {workspaces.filter((w) => Boolean(w.lastJobError)).length}
                </p>
              </div>
            </div>
          </div>

          <div className={`${CARD} lg:col-span-8`}>
            <h2 className="text-sm font-bold text-gray-900 mb-3">
              Pemakaian Kuota Menit vs Batas Paket per Tenant
            </h2>
            <div className="h-[180px] w-full">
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
                    dataKey="used"
                    name="Menit Terpakai"
                    fill="#F26522"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="limit"
                    name="Batas Paket"
                    fill="#1B4965"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className={CARD}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="relative w-full sm:w-[280px]">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama workspace atau email..."
                className="h-9 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-xs focus:border-[#F26522] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1">
              {(["Semua", "Free", "Pro", "Team"] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => {
                    setPlanFilter(tier);
                    setPage(1);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-bold cursor-pointer ${
                    planFilter === tier
                      ? "bg-[#F26522] text-white"
                      : "text-gray-600 hover:bg-white"
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-[11px] font-bold uppercase text-gray-500">
                  <th className="pb-3 pr-4">Workspace &amp; Pemilik</th>
                  <th className="pb-3 px-3">Paket</th>
                  <th className="pb-3 px-3">Kuota Terpakai</th>
                  <th className="pb-3 px-3">Status</th>
                  <th className="pb-3 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((ws) => {
                  const pct = Math.min(
                    100,
                    Math.round((ws.usedMinutes / ws.limitMinutes) * 100),
                  );
                  return (
                    <tr key={ws.id} className="hover:bg-gray-50/70">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${ws.avatarBg}`}
                          >
                            {ws.initials}
                          </span>
                          <div>
                            <p className="font-bold text-gray-900">{ws.name}</p>
                            <p className="text-[11px] text-gray-500">
                              {ws.ownerName} · {ws.ownerEmail}
                            </p>
                            {ws.lastJobError ? (
                              <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-rose-600">
                                <AlertTriangle size={11} /> {ws.lastJobError}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="rounded-md bg-gray-100 px-2 py-0.5 font-bold text-gray-700">
                          {ws.plan}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 min-w-[180px]">
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="font-semibold text-gray-700">
                            {ws.usedMinutes} / {ws.limitMinutes} mnt
                          </span>
                          <span className="text-gray-400">{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-gray-100">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full rounded-full bg-[#F26522]"
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            ws.status === "Aktif"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-600"
                          }`}
                        >
                          {ws.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenQuotaModal(ws)}
                            className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                          >
                            <Plus size={11} /> Sesuaikan Kuota
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleSuspend(ws.id)}
                            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                              ws.status === "Aktif"
                                ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            <Ban size={11} />
                            {ws.status === "Aktif" ? "Tangguhkan" : "Aktifkan"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <PaginationBar
            pagination={pagination}
            onPageChange={setPage}
            itemLabel="workspace"
          />
        </div>
      </div>

      {/* Modal Penyesuaian Kuota Manual dengan Alasan Wajib */}
      <AdminModal
        isOpen={Boolean(quotaModalWs)}
        title={`Sesuaikan Kuota — ${quotaModalWs?.name ?? ""}`}
        description="Penambahan kuota otomatis dicatat ke dalam Log Audit keamanan."
        onClose={() => setQuotaModalWs(null)}
      >
        <form onSubmit={handleSubmitQuota} className="flex flex-col gap-3.5">
          <div>
            <label
              htmlFor="bonus-mins"
              className="block text-xs font-bold text-gray-700 mb-1"
            >
              Tambahan Menit Transkripsi
            </label>
            <input
              id="bonus-mins"
              type="number"
              min={1}
              value={bonusMinutes}
              onChange={(e) => setBonusMinutes(e.target.value)}
              className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs text-gray-900 focus:border-[#F26522] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="adjust-reason"
              className="block text-xs font-bold text-gray-700 mb-1"
            >
              Alasan Penyesuaian (Wajib)
            </label>
            <textarea
              id="adjust-reason"
              rows={2}
              placeholder="cth. Kompensasi timeout STT Deepgram pada rapat direksi"
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
              className="w-full rounded-lg border border-gray-200 p-2.5 text-xs text-gray-900 focus:border-[#F26522] focus:outline-none"
            />
          </div>

          {modalError ? (
            <p className="text-xs font-semibold text-rose-600">{modalError}</p>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setQuotaModalWs(null)}
              className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#F26522] px-4 py-2 text-xs font-bold text-white hover:bg-[#dc5618] cursor-pointer"
            >
              Simpan &amp; Catat Audit
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
