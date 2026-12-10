"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Key, Save, ShieldBan } from "lucide-react";
import {
  createSuperadminApiKey,
  fetchSuperadminSecurity,
  toggleSuperadminApiKey,
  unblockSuperadminIp,
  updateSuperadminSecurityPolicy,
} from "@/lib/superadmin-api";
import type { BlockedIpItem, PartnerApiKeyItem } from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function SecurityPageClient() {
  const [blockDisposable, setBlockDisposable] = useState(true);
  const [maxUploadsPerHour, setMaxUploadsPerHour] = useState("15");
  const [blockedIps, setBlockedIps] = useState<readonly BlockedIpItem[]>([]);
  const [apiKeys, setApiKeys] = useState<readonly PartnerApiKeyItem[]>([]);
  const [newKeySecret, setNewKeySecret] = useState<string | null>(null);
  const [policyNotice, setPolicyNotice] = useState<string | null>(null);

  const reloadSecurity = useCallback(async () => {
    const res = await fetchSuperadminSecurity();
    if (res.success && res.data) {
      setBlockDisposable(res.data.blockDisposableEmail);
      setMaxUploadsPerHour(String(res.data.maxUploadsPerHour));
      setBlockedIps(res.data.blockedIps);
      setApiKeys(res.data.apiKeys);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchSuperadminSecurity()
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        setBlockDisposable(res.data.blockDisposableEmail);
        setMaxUploadsPerHour(String(res.data.maxUploadsPerHour));
        setBlockedIps(res.data.blockedIps);
        setApiKeys(res.data.apiKeys);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSavePolicy = async (
    nextDisposable: boolean,
    nextMaxUploads: number,
  ) => {
    const res = await updateSuperadminSecurityPolicy(
      nextDisposable,
      nextMaxUploads,
    );
    if (res.success) {
      setPolicyNotice("Aturan perlindungan anti-abuse tersimpan ke PostgreSQL.");
      await reloadSecurity();
    }
  };

  const handleWhitelistIp = async (id: string) => {
    const res = await unblockSuperadminIp(id);
    if (res.success) {
      await reloadSecurity();
    }
  };

  const handleToggleApiKey = async (id: string) => {
    const res = await toggleSuperadminApiKey(id);
    if (res.success) {
      await reloadSecurity();
    }
  };

  const handleCreateApiKey = async () => {
    const res = await createSuperadminApiKey(
      `Partner Integration Key #${apiKeys.length + 1}`,
      120,
    );
    if (res.success && res.data) {
      if (res.data.plainKey) {
        setNewKeySecret(res.data.plainKey);
      }
      await reloadSecurity();
    }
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
        {policyNotice ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            {policyNotice}
          </div>
        ) : null}

        {newKeySecret ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950">
            <strong>API Key Baru Dibuat (salin sekarang):</strong>{" "}
            <code className="font-mono font-bold">{newKeySecret}</code>
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`${CARD} lg:col-span-5`}>
            <h2 className="text-sm font-bold text-gray-900 mb-3">
              Aturan Perlindungan Pendaftaran &amp; Upload
            </h2>

            <div className="flex flex-col gap-4 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-gray-200 p-3">
                <div>
                  <p className="font-bold text-gray-900">
                    Blokir Email Sementara (Disposable)
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Cegah spam registrasi domain mailinator/yopmail/tempmail
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleSavePolicy(
                      !blockDisposable,
                      Number.parseInt(maxUploadsPerHour, 10) || 15,
                    )
                  }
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
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    value={maxUploadsPerHour}
                    onChange={(e) => setMaxUploadsPerHour(e.target.value)}
                    className="h-9 w-full rounded-lg border border-gray-200 px-3"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleSavePolicy(
                        blockDisposable,
                        Number.parseInt(maxUploadsPerHour, 10) || 15,
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1B4965] px-3 text-xs font-bold text-white cursor-pointer"
                  >
                    <Save size={12} /> Simpan
                  </button>
                </div>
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
          {apiKeys.length === 0 ? (
            <p className="py-8 text-center text-xs text-gray-400">
              Belum ada API Key yang dibuat. Klik &quot;Buat API Key&quot; di kanan atas.
            </p>
          ) : (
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
          )}
        </div>
      </div>
    </div>
  );
}
