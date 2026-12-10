"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import {
  createSuperadminAnnouncement,
  fetchSuperadminReleases,
  toggleSuperadminAnnouncement,
  toggleSuperadminFlag,
} from "@/lib/superadmin-api";
import type {
  BroadcastAnnouncement,
  FeatureFlagItem,
} from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";
import { AdminModal } from "@/components/superadmin/AdminModal";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function ReleasesPageClient() {
  const [flags, setFlags] = useState<readonly FeatureFlagItem[]>([]);
  const [announcements, setAnnouncements] = useState<
    readonly BroadcastAnnouncement[]
  >([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newMsg, setNewMsg] = useState("");
  const [newType, setNewType] =
    useState<BroadcastAnnouncement["alertType"]>("Info");

  const reloadReleases = useCallback(async () => {
    const res = await fetchSuperadminReleases();
    if (res.success && res.data) {
      setFlags(res.data.flags);
      setAnnouncements(res.data.announcements);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchSuperadminReleases()
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        setFlags(res.data.flags);
        setAnnouncements(res.data.announcements);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const toggleFlag = async (id: string) => {
    const res = await toggleSuperadminFlag(id);
    if (res.success) {
      await reloadReleases();
    }
  };

  const handleToggleAnnouncement = async (id: string) => {
    const res = await toggleSuperadminAnnouncement(id);
    if (res.success) {
      await reloadReleases();
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newMsg.trim()) return;
    const res = await createSuperadminAnnouncement({
      title: newTitle.trim(),
      message: newMsg.trim(),
      alertType: newType,
      targetRole: "Semua Pengguna",
    });
    if (res.success) {
      setNewTitle("");
      setNewMsg("");
      setModalOpen(false);
      await reloadReleases();
    }
  };

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Feature Flags & Rilis"
        breadcrumb="Feature Flags & Rilis"
        primaryCtaLabel="Buat Pengumuman"
        onPrimaryCtaClick={() => setModalOpen(true)}
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Matriks Feature Flags Platform (Sinkron ke Ruang User)
          </h2>
          <div className="divide-y divide-gray-100">
            {flags.map((flag) => (
              <div
                key={flag.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900">
                      {flag.label}
                    </span>
                    <span className="rounded bg-gray-100 px-2 py-0.5 font-mono text-[10px] text-gray-600">
                      {flag.key}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    {flag.description} · Target:{" "}
                    <strong>{flag.rolloutScope}</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFlag(flag.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1 text-[11px] font-bold cursor-pointer ${
                    flag.enabled
                      ? "bg-[#F26522] text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {flag.enabled ? "Aktif" : "Nonaktif"}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Banner Pengumuman In-App (Langsung Tampil di Dasbor User)
          </h2>
          {announcements.length === 0 ? (
            <p className="py-8 text-center text-xs text-gray-400">
              Belum ada pengumuman yang diterbitkan. Klik &quot;Buat Pengumuman&quot; untuk menyiarkan ke seluruh workspace User.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {announcements.map((ann) => (
                <div
                  key={ann.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-4 text-xs ${
                    ann.active
                      ? "border-orange-200 bg-orange-50/70"
                      : "border-gray-200 bg-gray-50/50 opacity-75"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <Megaphone
                      size={16}
                      className="mt-0.5 shrink-0 text-[#F26522]"
                    />
                    <div>
                      <p className="font-bold text-gray-900">
                        [{ann.alertType}] {ann.title}
                      </p>
                      <p className="mt-0.5 text-gray-700">{ann.message}</p>
                      <p className="mt-1 text-[11px] text-gray-500">
                        Target: {ann.targetRole} · Status:{" "}
                        <strong>{ann.active ? "Tayang" : "Disembunyikan"}</strong>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleAnnouncement(ann.id)}
                    className="shrink-0 rounded-md border border-gray-200 bg-white px-3 py-1 text-[11px] font-bold text-gray-700 cursor-pointer"
                  >
                    {ann.active ? "Tarik Banner" : "Tayangkan"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AdminModal
        isOpen={modalOpen}
        title="Terbitkan Pengumuman In-App Baru"
        description="Banner akan langsung tampil di bagian atas dasbor seluruh pengguna."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handlePublish} className="flex flex-col gap-3.5">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Judul Pengumuman
            </label>
            <input
              type="text"
              required
              placeholder="cth. Pemeliharaan Terjadwal Akhir Pekan"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Tipe Peringatan
            </label>
            <select
              value={newType}
              onChange={(e) =>
                setNewType(e.target.value as BroadcastAnnouncement["alertType"])
              }
              className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs"
            >
              <option value="Info">Info</option>
              <option value="Peringatan">Peringatan</option>
              <option value="Pemeliharaan">Pemeliharaan</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Isi Pesan
            </label>
            <textarea
              rows={3}
              required
              value={newMsg}
              onChange={(e) => setNewMsg(e.target.value)}
              className="w-full rounded-lg border border-gray-200 p-2.5 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#F26522] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Terbitkan
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
