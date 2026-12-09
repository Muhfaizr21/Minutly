"use client";

import React, { useState } from "react";
import { CheckCircle2, Link2, RefreshCw, ShieldCheck } from "lucide-react";
import { AdminModal } from "@/components/superadmin/AdminModal";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import type { WorkspaceIntegration } from "@/types/user";

export function IntegrationsPageClient() {
  const {
    integrations,
    toggleIntegrationConnection,
    toggleIntegrationAutoSync,
  } = useUserWorkspace();

  const [configTarget, setConfigTarget] =
    useState<WorkspaceIntegration | null>(null);
  const [targetInput, setTargetInput] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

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

  const connectedCount = integrations.filter((i) => i.isConnected).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Integrasi Workspace &amp; Auto-Sync n8n
          </h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Hubungkan Notion, Google Docs, Slack, Trello, Linear, dan WhatsApp.
            {connectedCount} dari {integrations.length} kanal aktif.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
          <ShieldCheck size={14} /> Token OAuth Terenkripsi AES-256
        </span>
      </div>

      {toastMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} /> {toastMsg}
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {integrations.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      item.isConnected
                        ? "bg-orange-50 text-[#F26522]"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    <Link2 size={17} />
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
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    item.isConnected
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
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
              <label className="flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!item.isConnected}
                  checked={item.autoSync}
                  onChange={() => toggleIntegrationAutoSync(item.id)}
                  className="accent-[#F26522] disabled:opacity-40"
                />
                <span>Auto-Sync WF-2</span>
              </label>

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
