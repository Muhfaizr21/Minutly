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
import { KeyRound, RefreshCw } from "lucide-react";
import {
  fetchSuperadminIntegrations,
  rotateWebhookSecret,
  toggleSuperadminOAuthProvider,
} from "@/lib/superadmin-api";
import type {
  OAuthProviderConfig,
  TenantTokenErrorItem,
} from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function IntegrationsPageClient() {
  const [providers, setProviders] = useState<readonly OAuthProviderConfig[]>(
    [],
  );
  const [tokenErrors, setTokenErrors] = useState<
    readonly TenantTokenErrorItem[]
  >([]);
  const [webhookPreview, setWebhookPreview] = useState(
    "mnt_whsec_••••••••••••a91f",
  );
  const [pingResult, setPingResult] = useState<string | null>(null);

  const reloadIntegrations = useCallback(async () => {
    const res = await fetchSuperadminIntegrations();
    if (res.success && res.data) {
      setProviders(res.data.providers);
      setTokenErrors(res.data.tokenErrors);
      setWebhookPreview(res.data.webhookSecretPreview);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchSuperadminIntegrations()
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        setProviders(res.data.providers);
        setTokenErrors(res.data.tokenErrors);
        setWebhookPreview(res.data.webhookSecretPreview);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleToggleProvider = async (id: string) => {
    const res = await toggleSuperadminOAuthProvider(id);
    if (res.success) {
      setPingResult(
        "Status provider OAuth diperbarui di database dan disinkronkan ke ruang User.",
      );
      await reloadIntegrations();
    }
  };

  const handleRotateSecret = async () => {
    const res = await rotateWebhookSecret();
    if (res.success && res.data) {
      setWebhookPreview(res.data.webhookSecretPreview);
      setPingResult(
        "X-Minutly-Secret berhasil dirotasi di PostgreSQL system_settings.",
      );
    }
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
        primaryCtaLabel="Segarkan Status"
        onPrimaryCtaClick={reloadIntegrations}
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
              Adopsi Integrasi OAuth per Penyedia (Workspace Terhubung Riil)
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

          <div
            className={`${CARD} xl:col-span-5 flex flex-col justify-between`}
          >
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
                      {webhookPreview}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRotateSecret}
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
                      Terkontrol oleh policy PostgreSQL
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                <span className="font-bold text-gray-500">
                  {prov.expiredTokens} error
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Log Error Sinkronisasi Integrasi Tenant
          </h2>
          {tokenErrors.length === 0 ? (
            <p className="py-6 text-center text-xs text-gray-400">
              Tidak ada error sinkronisasi integrasi yang tercatat.
            </p>
          ) : (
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
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
