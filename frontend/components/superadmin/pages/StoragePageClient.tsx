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
import { HardDrive, Trash2 } from "lucide-react";
import {
  fetchSuperadminStorage,
  purgeOrphanStorage,
  updateRetentionPolicy,
} from "@/lib/superadmin-api";
import type { StorageWorkspaceItem } from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function StoragePageClient() {
  const [items, setItems] = useState<readonly StorageWorkspaceItem[]>([]);
  const [freeDays, setFreeDays] = useState("7");
  const [proDays, setProDays] = useState("90");
  const [teamDays, setTeamDays] = useState("365");
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const reloadStorage = useCallback(async () => {
    const res = await fetchSuperadminStorage();
    if (res.success && res.data) {
      setItems(res.data.workspaces);
      setFreeDays(String(res.data.freeDays));
      setProDays(String(res.data.proDays));
      setTeamDays(String(res.data.teamDays));
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchSuperadminStorage()
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        setItems(res.data.workspaces);
        setFreeDays(String(res.data.freeDays));
        setProDays(String(res.data.proDays));
        setTeamDays(String(res.data.teamDays));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const totalGb = items.reduce((acc, i) => acc + i.usedGb, 0);
  const totalOrphans = items.reduce((acc, i) => acc + i.orphanFiles, 0);

  const handlePurgeOrphans = async (workspaceId = "") => {
    const res = await purgeOrphanStorage(workspaceId);
    if (res.success) {
      setStatusNote(
        `${res.data?.purgedCount ?? 0} file yatim berhasil dibersihkan dari database storage_objects.`,
      );
      await reloadStorage();
    }
  };

  const handleSaveRetention = async () => {
    const res = await updateRetentionPolicy({
      freeDays: Number.parseInt(freeDays, 10) || 7,
      proDays: Number.parseInt(proDays, 10) || 90,
      teamDays: Number.parseInt(teamDays, 10) || 365,
    });
    if (res.success) {
      setStatusNote(
        "Kebijakan retensi audio diperbarui & langsung tersinkron ke Billing User.",
      );
      await reloadStorage();
    }
  };

  const chartData = items.map((it) => ({
    name: it.workspace.split(" ")[0],
    terpakai: Number(it.usedGb.toFixed(3)),
    batas: it.limitGb,
  }));

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Penyimpanan & Retensi Media"
        breadcrumb="Penyimpanan & Retensi"
        primaryCtaLabel="Bersihkan File Yatim"
        onPrimaryCtaClick={() => handlePurgeOrphans("")}
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        {statusNote ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            {statusNote}
          </div>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className={CARD}>
            <p className="text-xs font-semibold text-gray-500">
              Total Pemakaian Storage R2 / S3
            </p>
            <p className="mt-1 text-2xl font-extrabold text-gray-900">
              {totalGb.toFixed(2)} GB
            </p>
            <p className="mt-1 text-[11px] text-gray-400">
              Akumulasi objek media di storage_objects
            </p>
          </div>

          <div className={CARD}>
            <p className="text-xs font-semibold text-gray-500">
              File Yatim (Orphan Files)
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#F26522]">
              {totalOrphans} File
            </p>
            <p className="mt-1 text-[11px] text-gray-400">
              Upload gagal atau tidak tertaut ke rapat aktif
            </p>
          </div>

          <div className={CARD}>
            <p className="text-xs font-semibold text-gray-500">
              Kebijakan Retensi Audio Aktif
            </p>
            <p className="mt-1 text-2xl font-extrabold text-gray-900">
              {freeDays} / {proDays} / {teamDays} hr
            </p>
            <p className="mt-1 text-[11px] text-gray-400">
              Teks transkrip &amp; notulen tetap disimpan permanen
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className={`${CARD} xl:col-span-7`}>
            <h2 className="text-sm font-bold text-gray-900 mb-3">
              Pemakaian Object Storage per Workspace (GB)
            </h2>
            <div className="h-[210px] w-full">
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
                    dataKey="terpakai"
                    name="Terpakai (GB)"
                    fill="#F26522"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="batas"
                    name="Batas Paket (GB)"
                    fill="#1B4965"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div
            className={`${CARD} xl:col-span-5 flex flex-col justify-between`}
          >
            <div>
              <h2 className="text-sm font-bold text-gray-900 mb-3">
                Aturan Auto-Delete Audio Mentah
              </h2>
              <div className="flex flex-col gap-3 text-xs">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Paket Free (Hari)
                  </label>
                  <input
                    type="number"
                    value={freeDays}
                    onChange={(e) => setFreeDays(e.target.value)}
                    className="h-9 w-full rounded-lg border border-gray-200 px-3"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Paket Pro (Hari)
                  </label>
                  <input
                    type="number"
                    value={proDays}
                    onChange={(e) => setProDays(e.target.value)}
                    className="h-9 w-full rounded-lg border border-gray-200 px-3"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Paket Team (Hari)
                  </label>
                  <input
                    type="number"
                    value={teamDays}
                    onChange={(e) => setTeamDays(e.target.value)}
                    className="h-9 w-full rounded-lg border border-gray-200 px-3"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveRetention}
              className="mt-4 w-full rounded-lg bg-[#1B4965] py-2 text-xs font-bold text-white hover:bg-[#143950] cursor-pointer"
            >
              Simpan Kebijakan Retensi
            </button>
          </div>
        </div>

        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Rincian Penyimpanan per Tenant
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-[11px] font-bold uppercase text-gray-500">
                  <th className="pb-3">Workspace</th>
                  <th className="pb-3">Paket</th>
                  <th className="pb-3">Jumlah File</th>
                  <th className="pb-3">Ukuran</th>
                  <th className="pb-3">File Yatim</th>
                  <th className="pb-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((it) => (
                  <tr key={it.id} className="hover:bg-gray-50/70">
                    <td className="py-3.5 font-bold text-gray-900 flex items-center gap-2">
                      <HardDrive size={14} className="text-gray-400" />
                      {it.workspace}
                    </td>
                    <td className="py-3.5 text-gray-600">{it.plan}</td>
                    <td className="py-3.5 text-gray-700">
                      {it.filesCount} file
                    </td>
                    <td className="py-3.5 font-semibold text-gray-900">
                      {it.usedGb.toFixed(3)} / {it.limitGb} GB
                    </td>
                    <td className="py-3.5 text-[#F26522] font-bold">
                      {it.orphanFiles}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handlePurgeOrphans(it.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                      >
                        <Trash2 size={11} /> Bersihkan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
