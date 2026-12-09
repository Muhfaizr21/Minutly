"use client";

import React, { useState } from "react";
import { Eye, LifeBuoy } from "lucide-react";
import { INITIAL_SUPPORT_TICKETS } from "@/lib/superadmin-data";
import type { SupportTicketItem } from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";
import { AdminModal } from "@/components/superadmin/AdminModal";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function SupportPageClient() {
  const [tickets, setTickets] = useState<readonly SupportTicketItem[]>(
    INITIAL_SUPPORT_TICKETS,
  );
  const [impersonateTarget, setImpersonateTarget] =
    useState<SupportTicketItem | null>(null);
  const [reason, setReason] = useState("");
  const [activeSessionBanner, setActiveSessionBanner] = useState<string | null>(
    null,
  );

  const handleResolve = (id: string) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "Selesai" } : t)),
    );
  };

  const handleStartImpersonate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!impersonateTarget || !reason.trim()) return;
    setActiveSessionBanner(
      `Sesi Impersonasi Read-Only (15 Menit) aktif untuk ${impersonateTarget.workspace} — Alasan "${reason.trim()}" dicatat di Log Audit.`,
    );
    setImpersonateTarget(null);
    setReason("");
  };

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Dukungan & Impersonasi Aman"
        breadcrumb="Dukungan & Impersonasi"
        primaryCtaLabel="Mode Inspeksi Aman"
        onPrimaryCtaClick={() => setImpersonateTarget(tickets[0])}
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        {activeSessionBanner ? (
          <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
            <span>{activeSessionBanner}</span>
            <button
              type="button"
              onClick={() => setActiveSessionBanner(null)}
              className="rounded bg-white px-2 py-1 text-[11px] font-bold text-amber-900 border border-amber-200 cursor-pointer"
            >
              Akhiri Sesi
            </button>
          </div>
        ) : null}

        <div className={CARD}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-900">
              Antrean Tiket &amp; Inspektor Error Ramah Privasi
            </h2>
            <span className="text-xs text-gray-500">
              Transkrip rapat asli tetap disamarkan demi privasi tenant
            </span>
          </div>

          <div className="flex flex-col divide-y divide-gray-100">
            {tickets.map((t) => (
              <div
                key={t.id}
                className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-gray-900">
                      {t.id}
                    </span>
                    <span className="font-bold text-[#F26522]">
                      {t.workspace}
                    </span>
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-700">
                      {t.category}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        t.status === "Selesai"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-gray-500">
                    Pelapor: {t.reporter} · Referensi: {t.jobId}
                  </p>
                  <div className="mt-2 rounded-lg border border-gray-200 bg-gray-50 p-2.5 font-mono text-[11px] text-gray-700">
                    {t.technicalTrace}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setImpersonateTarget(t)}
                    className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    <Eye size={12} /> Impersonasi Read-Only
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResolve(t.id)}
                    className="inline-flex items-center gap-1 rounded-md bg-[#F26522] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#dc5618] cursor-pointer"
                  >
                    <LifeBuoy size={12} /> Selesaikan
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AdminModal
        isOpen={Boolean(impersonateTarget)}
        title={`Konfirmasi Impersonasi Read-Only`}
        description={`Akses terbatas 15 menit untuk ${impersonateTarget?.workspace ?? ""}. Isi transkrip sensitif disamarkan.`}
        onClose={() => setImpersonateTarget(null)}
      >
        <form onSubmit={handleStartImpersonate} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Alasan Akses Dukungan (Wajib dicatat di Log Audit)
            </label>
            <textarea
              rows={2}
              required
              placeholder="cth. Debug error webhook WF-2 sesuai tiket TKT-409"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border border-gray-200 p-2.5 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setImpersonateTarget(null)}
              className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#F26522] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Mulai Sesi 15 Menit
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
