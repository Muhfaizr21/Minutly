"use client";

import React, { useState } from "react";
import { Megaphone } from "lucide-react";
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_FEATURE_FLAGS,
} from "@/lib/superadmin-data";
import type {
  BroadcastAnnouncement,
  FeatureFlagItem,
} from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";
import { AdminModal } from "@/components/superadmin/AdminModal";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function ReleasesPageClient() {
  const [flags, setFlags] = useState<readonly FeatureFlagItem[]>(
    INITIAL_FEATURE_FLAGS,
  );
  const [announcements, setAnnouncements] = useState<
    readonly BroadcastAnnouncement[]
  >(INITIAL_ANNOUNCEMENTS);
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newMsg, setNewMsg] = useState("");
  const [newType, setNewType] =
    useState<BroadcastAnnouncement["alertType"]>("Info");

  const toggleFlag = (id: string) => {
    setFlags((prev) =>
      prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f)),
    );
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newMsg.trim()) return;
    setAnnouncements((prev) => [
      {
        id: `ann-${prev.length + 1}`,
        title: newTitle.trim(),
        message: newMsg.trim(),
        alertType: newType,
        targetRole: "Semua Pengguna",
        active: true,
      },
      ...prev,
    ]);
    setNewTitle("");
    setNewMsg("");
    setModalOpen(false);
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
            Matriks Feature Flags Platform
          </h2>
          <div className="divide-y divide-gray-100">
            {flags.map((flag) => (
              <div
                key={flag.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900">{flag.label}</span>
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
            Banner Pengumuman In-App Aktif
          </h2>
          <div className="flex flex-col gap-3">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50/70 p-4 text-xs"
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
                      Target: {ann.targetRole}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setAnnouncements((prev) =>
                      prev.map((a) =>
                        a.id === ann.id ? { ...a, active: !a.active } : a,
                      ),
                    )
                  }
                  className="shrink-0 rounded-md border border-gray-200 bg-white px-3 py-1 text-[11px] font-bold text-gray-700 cursor-pointer"
                >
                  {ann.active ? "Tarik Banner" : "Tayangkan"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AdminModal
        isOpen={modalOpen}
        title="Terbitkan Pengumuman In-App Baru"
        description="Banner akan tampil di bagian atas dasbor seluruh pengguna."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handlePublish} className="flex flex-col gap-3.5">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Judul Pengumuman
            </label>
            <input
              type="text"
              placeholder="cth. Pemeliharaan Terjadwal Webhook n8n"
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
