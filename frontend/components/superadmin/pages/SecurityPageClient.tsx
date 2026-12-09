"use client";

import React, { useState } from "react";
import { Key, ShieldBan } from "lucide-react";
import {
  INITIAL_API_KEYS,
  INITIAL_BLOCKED_IPS,
} from "@/lib/superadmin-data";
import type { BlockedIpItem, PartnerApiKeyItem } from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function SecurityPageClient() {
  const [blockDisposable, setBlockDisposable] = useState(true);
  const [maxUploadsPerHour, setMaxUploadsPerHour] = useState("15");
  const [blockedIps, setBlockedIps] =
    useState<readonly BlockedIpItem[]>(INITIAL_BLOCKED_IPS);
  const [apiKeys, setApiKeys] =
    useState<readonly PartnerApiKeyItem[]>(INITIAL_API_KEYS);

  const handleWhitelistIp = (id: string) => {
    setBlockedIps((prev) => prev.filter((item) => item.id !== id));
  };

  const handleToggleApiKey = (id: string) => {
    setApiKeys((prev) =>
      prev.map((k) => (k.id === id ? { ...k, active: !k.active } : k)),
    );
  };

  const handleCreateApiKey = () => {
    setApiKeys((prev) => [
      {
        id: `key-${prev.length + 1}`,
        name: `Partner Integration Key #${prev.length + 1}`,
        prefix: `mnt_live_${10 + prev.length}x••••`,
        rateLimitRpm: 120,
        lastUsed: "Baru dibuat",
        active: true,
      },
      ...prev,
    ]);
  };

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Anti-Abuse, Rate Limit & API Key"
        breadcrumb="Anti-Abuse & API Key"
        primaryCtaLabel="Buat API Key"
        onPrimaryCtaClick={handleCreateApiKey}
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`${CARD} lg:col-span-5`}>
            <h2 className="text-sm font-bold text-gray-900 mb-3">
              Aturan Perlindungan Paket Free &amp; Upload
            </h2>

            <div className="flex flex-col gap-4 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-gray-200 p-3">
                <div>
                  <p className="font-bold text-gray-900">
                    Blokir Email Sementara (Disposable)
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Cegah pendaftar spam pada paket Free 60 menit
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setBlockDisposable((prev) => !prev)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                    blockDisposable
                      ? "bg-[#F26522] text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {blockDisposable ? "Aktif" : "Mati"}
                </button>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Batas Upload Maksimal per Jam / IP
                </label>
                <input
                  type="number"
                  value={maxUploadsPerHour}
                  onChange={(e) => setMaxUploadsPerHour(e.target.value)}
                  className="h-9 w-full rounded-lg border border-gray-200 px-3"
                />
              </div>
            </div>
          </div>

          <div className={`${CARD} lg:col-span-7`}>
            <h2 className="text-sm font-bold text-gray-900 mb-3">
              Daftar IP &amp; Aktivitas Mencurigakan yang Diblokir
            </h2>
            {blockedIps.length === 0 ? (
              <p className="py-8 text-center text-xs text-gray-400">
                Tidak ada IP yang sedang diblokir.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {blockedIps.map((ip) => (
                  <div
                    key={ip.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div className="flex items-start gap-2.5">
                      <ShieldBan
                        size={16}
                        className="mt-0.5 shrink-0 text-rose-600"
                      />
                      <div>
                        <p className="font-mono font-bold text-gray-900">
                          {ip.ipAddress} ({ip.attempts} percobaan)
                        </p>
                        <p className="text-[11px] text-gray-500">
                          {ip.reason} · {ip.blockedAt}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleWhitelistIp(ip.id)}
                      className="rounded-md border border-gray-200 px-3 py-1 text-[11px] font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      Buka Blokir
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            API Key Platform &amp; Partner Eksternal
          </h2>
          <div className="divide-y divide-gray-100">
            {apiKeys.map((k) => (
              <div
                key={k.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-700">
                    <Key size={15} />
                  </span>
                  <div>
                    <p className="font-bold text-gray-900">{k.name}</p>
                    <p className="font-mono text-[11px] text-gray-500">
                      {k.prefix} · Rate limit: {k.rateLimitRpm} req/mnt ·
                      Dipakai: {k.lastUsed}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleApiKey(k.id)}
                  className={`rounded-md px-3 py-1 text-[11px] font-bold cursor-pointer ${
                    k.active
                      ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {k.active ? "Cabut Key" : "Aktifkan Kembali"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
