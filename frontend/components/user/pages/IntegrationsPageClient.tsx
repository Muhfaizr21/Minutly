"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Clock,
  Link2,
  RefreshCw,
  ShieldCheck,
  Zap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AdminModal } from "@/components/superadmin/AdminModal";
import { ChartTooltip } from "@/components/user/shared/ChartTooltip";
import { ToggleSwitch } from "@/components/user/shared/ToggleSwitch";
import { UserPageHeader } from "@/components/user/shared/UserPageHeader";
import { UserStatCard } from "@/components/user/shared/UserStatCard";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import type { WorkspaceIntegration } from "@/types/user";

const SYNC_VOLUME_DATA = [
  { kanal: "Notion", Terkirim: 48 },
  { kanal: "Slack", Terkirim: 64 },
  { kanal: "Linear", Terkirim: 31 },
  { kanal: "GDocs", Terkirim: 22 },
  { kanal: "WhatsApp", Terkirim: 54 },
  { kanal: "Email", Terkirim: 39 },
] as const;

export function IntegrationsPageClient() {
  const {
    integrations,
    syncLogs,
    toggleIntegrationConnection,
    toggleIntegrationAutoSync,
  } = useUserWorkspace();

  const [categoryFilter, setCategoryFilter] = useState<
    "ALL" | WorkspaceIntegration["category"]
  >("ALL");
  const [configTarget, setConfigTarget] =
    useState<WorkspaceIntegration | null>(null);
  const [targetInput, setTargetInput] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const filteredIntegrations = useMemo(() => {
    if (categoryFilter === "ALL") return integrations;
    return integrations.filter((item) => item.category === categoryFilter);
  }, [integrations, categoryFilter]);

  const connectedCount = integrations.filter((i) => i.isConnected).length;
  const autoSyncCount = integrations.filter((i) => i.autoSync).length;

  const handleOpenConnect = (item: WorkspaceIntegration) => {
    if (item.isConnected) {
      toggleIntegrationConnection(item.id);
      showToast(`Koneksi ${item.provider} diputuskan dari workspace.`);
      return;
    }
    setConfigTarget(item);
    setTargetInput(`Workspace ${item.provider} Utama`);
  };

  const handleConfirmConnect = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!configTarget) return;
    toggleIntegrationConnection(configTarget.id, targetInput);
    showToast(
      `${configTarget.provider} terhubung. Token dienkripsi AES-256 di backend Golang.`,
    );
    setConfigTarget(null);
  };

  return (
    <div className="space-y-5">
      <UserPageHeader
        breadcrumb="Integrations"
        title="Integrasi Workspace & Auto-Sync n8n"
        description="Hubungkan Notion, Google Docs, Slack, Trello, Linear, WhatsApp, dan aktifkan distribusi otomatis WF-2 setelah rapat selesai."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            <ShieldCheck size={14} /> Token OAuth Terenkripsi AES-256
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
          label="Kanal Terhubung"
          value={connectedCount}
          unit={`/ ${integrations.length}`}
          subtitle="Siap menerima distribusi notulen"
          iconGradientClass="bg-gradient-to-br from-[#F26522] to-[#FF8A4C] shadow-orange-500/20"
          icon={<Link2 size={20} />}
        />
        <UserStatCard
          label="Auto-Sync WF-2 Aktif"
          value={autoSyncCount}
          subtitle="Kirim otomatis pasca transkripsi"
          trendLabel="Otomatis"
          trendTone="positive"
          iconGradientClass="bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/20"
          icon={<Zap size={20} />}
        />
        <UserStatCard
          label="Distribusi Berhasil (Bulan Ini)"
          value={258}
          subtitle="Payload notulen & To-Do via n8n"
          trendLabel="99.2%"
          trendTone="positive"
          iconGradientClass="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20"
          icon={<CheckCircle2 size={20} />}
        />
        <UserStatCard
          label="Rata-rata Latensi Webhook"
          value="1.4"
          unit="dtk"
          subtitle="Koneksi Golang API -> WF-2"
          iconGradientClass="bg-gradient-to-br from-violet-500 to-purple-600 shadow-purple-500/20"
          icon={<Activity size={20} />}
        />
      </div>

      {/* Sync Volume Chart */}
      <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-bold text-gray-900">
              Volume Pengiriman Notulen &amp; To-Do per Kanal
            </h2>
            <p className="text-[11px] text-gray-500">
              Total eksekusi webhook distribusi WF-2 selama 30 hari terakhir.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "Dokumentasi", "Notifikasi", "Project Board"] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    categoryFilter === cat
                      ? "bg-[#F26522] text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-orange-50"
                  }`}
                >
                  {cat === "ALL" ? "Semua Kanal" : cat}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="h-[175px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...SYNC_VOLUME_DATA]}
              margin={{ top: 6, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#F1F5F9"
              />
              <XAxis
                dataKey="kanal"
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#94A3B8" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "#FFF7F2" }}
                content={<ChartTooltip unitSuffix="sync" />}
              />
              <Bar
                dataKey="Terkirim"
                fill="#F26522"
                barSize={26}
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredIntegrations.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs hover:border-orange-200 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      item.isConnected
                        ? "bg-orange-50 text-[#F26522]"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    <Link2 size={18} />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-gray-900">
                      {item.provider}
                    </h2>
                    <span className="text-[10px] font-semibold text-gray-400">
                      {item.category}
                    </span>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    item.isConnected
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      item.isConnected ? "bg-emerald-500" : "bg-gray-400"
                    }`}
                  />
                  {item.isConnected ? "Terhubung" : "Belum Aktif"}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-gray-600">
                {item.description}
              </p>

              <div className="mt-3 rounded-xl bg-gray-50 px-3 py-2 text-[11px] text-gray-600">
                <p className="truncate font-semibold text-gray-800">
                  Target: {item.targetLabel}
                </p>
                <p className="mt-0.5 text-gray-400">
                  Sync terakhir: {item.lastSyncAt}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
              <div className="flex items-center gap-2 text-xs font-medium text-gray-700">
                <ToggleSwitch
                  checked={item.autoSync}
                  disabled={!item.isConnected}
                  label={`Toggle Auto-Sync ${item.provider}`}
                  onToggle={() => toggleIntegrationAutoSync(item.id)}
                />
                <span>Auto-Sync</span>
              </div>

              <div className="flex items-center gap-2">
                {item.isConnected ? (
                  <button
                    type="button"
                    onClick={() =>
                      showToast(
                        `Ping uji webhook ${item.provider} via n8n sukses (200 OK).`,
                      )
                    }
                    title="Uji koneksi"
                    className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:bg-orange-50 hover:text-[#F26522] cursor-pointer"
                  >
                    <RefreshCw size={13} />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => handleOpenConnect(item)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    item.isConnected
                      ? "border border-gray-200 bg-white text-gray-700 hover:bg-rose-50 hover:text-rose-700"
                      : "bg-[#F26522] text-white hover:bg-[#DD5718]"
                  }`}
                >
                  {item.isConnected ? "Putuskan" : "Hubungkan"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Riwayat Pengiriman Notulen WF-2 & Pengingat WF-3 */}
      <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-bold text-gray-900">
              Riwayat Log Pengiriman WF-2 &amp; Pengingat WF-3
            </h2>
            <p className="text-[11px] text-gray-500">
              Audit transparansi pengiriman notulen dan pengingat harian langsung
              di workspace Anda.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500">
            <Clock size={12} /> {syncLogs.length} Aktivitas Terbaru
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-[11px] font-bold text-gray-500 uppercase">
                <th className="py-2.5 pr-3">Rapat / Target</th>
                <th className="py-2.5 pr-3">Workflow</th>
                <th className="py-2.5 pr-3">Kanal</th>
                <th className="py-2.5 pr-3">Detail</th>
                <th className="py-2.5 pr-3">Waktu</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {syncLogs.map((log) => (
                <tr key={log.id} className="hover:bg-orange-50/20">
                  <td className="py-3 pr-3 font-semibold text-gray-900">
                    {log.meetingTitle}
                  </td>
                  <td className="py-3 pr-3 font-medium text-gray-700">
                    {log.workflow}
                  </td>
                  <td className="py-3 pr-3 text-[#F26522] font-semibold">
                    {log.provider}
                  </td>
                  <td className="py-3 pr-3 text-gray-600">{log.detail}</td>
                  <td className="py-3 pr-3 text-gray-400">
                    {log.timestampLabel}
                  </td>
                  <td className="py-3 text-right">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        log.status === "Sukses"
                          ? "bg-emerald-50 text-emerald-700"
                          : log.status === "Menunggu"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdminModal
        isOpen={configTarget !== null}
        title={`Hubungkan ${configTarget?.provider ?? ""}`}
        description="Masukkan nama database, channel, atau target tujuan distribusi notulen WF-2."
        onClose={() => setConfigTarget(null)}
      >
        <form onSubmit={handleConfirmConnect} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Target Tujuan (Channel / Folder / Board)
            </label>
            <input
              type="text"
              required
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setConfigTarget(null)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#F26522] px-4 py-2 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
            >
              Otorisasi &amp; Hubungkan
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
