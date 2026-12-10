"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, LifeBuoy } from "lucide-react";
import {
  clearImpersonationToken,
  getImpersonationToken,
  setImpersonationToken,
} from "@/lib/api-client";
import {
  fetchSuperadminSupportTickets,
  resolveSuperadminTicket,
  startReadOnlyImpersonation,
  type SupportTicketWithWs,
} from "@/lib/superadmin-api";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";
import { AdminModal } from "@/components/superadmin/AdminModal";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function SupportPageClient() {
  const [tickets, setTickets] = useState<readonly SupportTicketWithWs[]>([]);
  const [impersonateTarget, setImpersonateTarget] =
    useState<SupportTicketWithWs | null>(null);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [activeSessionBanner, setActiveSessionBanner] = useState<string | null>(
    () =>
      getImpersonationToken()
        ? "Sesi Impersonasi Read-Only (15 Menit) sedang aktif di browser Anda."
        : null,
  );

  const reloadTickets = useCallback(async () => {
    const res = await fetchSuperadminSupportTickets();
    if (res.success && res.data) {
      setTickets(res.data);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchSuperadminSupportTickets()
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        setTickets(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleResolve = async (id: string) => {
    const res = await resolveSuperadminTicket(id);
    if (res.success) {
      await reloadTickets();
    }
  };

  const handleStartImpersonate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;

    const res = await startReadOnlyImpersonation({
      ticketId: impersonateTarget?.id,
      workspaceId: impersonateTarget?.workspaceId,
      reason: reason.trim(),
    });
    if (res.success && res.data) {
      setImpersonationToken(res.data.impersonationToken);
      setActiveSessionBanner(
        `Sesi Impersonasi Read-Only (${res.data.expiresInMinutes} Menit) aktif untuk ${res.data.workspaceName} — Alasan "${reason.trim()}" dicatat di Log Audit.`,
      );
      setImpersonateTarget(null);
      setManualModalOpen(false);
      setReason("");
      await reloadTickets();
    }
  };

  const handleEndSession = () => {
    clearImpersonationToken();
    setActiveSessionBanner(null);
  };

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Dukungan & Impersonasi Aman"
        breadcrumb="Dukungan & Impersonasi"
        primaryCtaLabel="Mode Inspeksi Aman"
        onPrimaryCtaClick={() => {
          if (tickets[0]) {
            setImpersonateTarget(tickets[0]);
          } else {
            setManualModalOpen(true);
          }
        }}
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        {activeSessionBanner ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
            <span>{activeSessionBanner}</span>
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1 rounded bg-[#F26522] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#dc5618]"
              >
                Buka Workspace (Read-Only) <ArrowRight size={12} />
              </Link>
              <button
                type="button"
                onClick={handleEndSession}
                className="rounded bg-white px-2.5 py-1 text-[11px] font-bold text-amber-900 border border-amber-200 cursor-pointer"
              >
                Akhiri Sesi
              </button>
            </div>
          </div>
        ) : null}

        <div className={CARD}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-sm font-bold text-gray-900">
              Antrean Tiket &amp; Inspektor Error Ramah Privasi (PostgreSQL)
            </h2>
            <span className="text-xs text-gray-500">
              Setiap sesi impersonasi read-only tercatat di Log Audit Kritis
            </span>
          </div>

          {tickets.length === 0 ? (
            <p className="py-10 text-center text-xs text-gray-400">
              Belum ada tiket dukungan dari workspace User. Anda tetap dapat memulai Mode Inspeksi Aman melalui tombol kanan atas.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-gray-100">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-gray-900">
                        {t.id.slice(0, 8)}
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
                    {t.status !== "Selesai" ? (
                      <button
                        type="button"
                        onClick={() => handleResolve(t.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-[#F26522] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#dc5618] cursor-pointer"
                      >
                        <LifeBuoy size={12} /> Selesaikan
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AdminModal
        isOpen={Boolean(impersonateTarget) || manualModalOpen}
        title="Konfirmasi Impersonasi Read-Only"
        description={`Akses terbatas 15 menit untuk ${impersonateTarget?.workspace ?? "Workspace Utama"}. Segala aksi ubah data diblokir di backend.`}
        onClose={() => {
          setImpersonateTarget(null);
          setManualModalOpen(false);
        }}
      >
        <form onSubmit={handleStartImpersonate} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Alasan Akses Dukungan (Wajib dicatat di Log Audit)
            </label>
            <textarea
              rows={2}
              required
              placeholder="cth. Inspeksi kendala kuota atau sinkronisasi integrasi workspace"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border border-gray-200 p-2.5 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setImpersonateTarget(null);
                setManualModalOpen(false);
              }}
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
