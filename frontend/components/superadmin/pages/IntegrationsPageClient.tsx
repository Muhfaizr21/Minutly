"use client";

import React, { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KeyRound, Mail, RefreshCw } from "lucide-react";
import {
  INITIAL_OAUTH_PROVIDERS,
  INITIAL_TOKEN_ERRORS,
} from "@/lib/superadmin-data";
import type {
  OAuthProviderConfig,
  TenantTokenErrorItem,
} from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function IntegrationsPageClient() {
  const [providers, setProviders] = useState<readonly OAuthProviderConfig[]>(
    INITIAL_OAUTH_PROVIDERS,
  );
  const [tokenErrors, setTokenErrors] = useState<
    readonly TenantTokenErrorItem[]
  >(INITIAL_TOKEN_ERRORS);
  const [pingResult, setPingResult] = useState<string | null>(null);

  const handleToggleProvider = (id: string) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p)),
    );
  };

  const handleNotifyOwner = (id: string) => {
    setTokenErrors((prev) =>
      prev.map((t) => (t.id === id ? { ...t, notified: true } : t)),
    );
  };

  const chartData = providers.map((p) => ({
    name: p.provider.split(" ")[0],
    aktif: p.connectedWorkspaces,
    error: p.expiredTokens,
  }));

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Integrasi & OAuth Global"
        breadcrumb="Integrasi & OAuth Global"
        primaryCtaLabel="Uji Ping Webhook n8n"
        onPrimaryCtaClick={() =>
          setPingResult(
            "Webhook n8n (WF-1..WF-4) merespons 200 OK dalam 36ms dengan X-Minutly-Secret valid.",
          )
        }
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        {pingResult ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            {pingResult}
          </div>
        ) : null}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className={`${CARD} xl:col-span-7`}>
            <h2 className="text-sm font-bold text-gray-900 mb-3">
              Adopsi Integrasi OAuth per Penyedia (Workspace Aktif)
            </h2>
            <div className="h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barSize={24}>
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
                    dataKey="aktif"
                    name="Workspace Terhubung"
                    fill="#1B4965"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={`${CARD} xl:col-span-5 flex flex-col justify-between`}>
            <div>
              <h2 className="text-sm font-bold text-gray-900 mb-3">
                Keamanan Token &amp; Secret Webhook
              </h2>
              <div className="space-y-3 text-xs">
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-gray-900">
                      Header X-Minutly-Secret
                    </p>
                    <p className="font-mono text-[11px] text-gray-500">
                      mnt_whsec_••••••••••••••••a91f
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPingResult(
                        "X-Minutly-Secret berhasil dirotasi dan disinkronkan ke Golang MVC.",
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    <RefreshCw size={11} /> Rotasi
                  </button>
                </div>

                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-gray-900">
                      Enkripsi Token OAuth DB
                    </p>
                    <p className="text-[11px] text-gray-500">
                      Standar AES-256-GCM · Terakhir diaudit hari ini
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    <KeyRound size={11} /> Aktif
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Registry Penyedia OAuth */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {providers.map((prov) => (
            <div key={prov.id} className={CARD}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-gray-900">
                  {prov.provider}
                </span>
                <button
                  type="button"
                  onClick={() => handleToggleProvider(prov.id)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                    prov.enabled
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {prov.enabled ? "Aktif" : "Nonaktif"}
                </button>
              </div>
              <p className="font-mono text-[11px] text-gray-400 mb-3">
                {prov.clientIdPreview}
              </p>
              <div className="flex items-center justify-between text-xs border-t border-gray-100 pt-2.5">
                <span className="text-gray-600">
                  <strong>{prov.connectedWorkspaces}</strong> terhubung
                </span>
                <span className="font-bold text-rose-600">
                  {prov.expiredTokens} token error
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Daftar Error Token Tenant */}
        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Daftar Token OAuth Workspace Bermasalah
          </h2>
          <div className="divide-y divide-gray-100">
            {tokenErrors.map((err) => (
              <div
                key={err.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-gray-900">
                    {err.workspace}{" "}
                    <span className="text-[#F26522]">({err.provider})</span>
                  </p>
                  <p className="text-[11px] text-rose-600">
                    {err.errorReason} · {err.failedAt}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={err.notified}
                  onClick={() => handleNotifyOwner(err.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-bold cursor-pointer ${
                    err.notified
                      ? "bg-gray-100 text-gray-500"
                      : "bg-[#F26522] text-white hover:bg-[#dc5618]"
                  }`}
                >
                  <Mail size={12} />
                  {err.notified
                    ? "Email Reconnect Terkirim"
                    : "Kirim Pengingat Reconnect"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
