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
import { CheckCircle2 } from "lucide-react";
import { SERVICE_HEALTH } from "@/lib/superadmin-data";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function SystemConfigPageClient() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [maxFileMb, setMaxFileMb] = useState("200");

  const latencyData = SERVICE_HEALTH.map((s) => ({
    name: s.service.split(" ")[0],
    ms: s.latencyMs,
  }));

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Konfigurasi Sistem"
        breadcrumb="Konfigurasi Sistem"
        primaryCtaLabel={
          maintenanceMode ? "Matikan Pemeliharaan" : "Mode Pemeliharaan"
        }
        onPrimaryCtaClick={() => setMaintenanceMode((prev) => !prev)}
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`${CARD} lg:col-span-6`}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-gray-900">
                  Mode Pemeliharaan &amp; Kontrol Upload
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Blokir sementara upload rekaman baru saat pemeliharaan
                  workflow n8n.
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  maintenanceMode
                    ? "bg-amber-50 text-amber-700"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {maintenanceMode ? "Aktif" : "Normal"}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-gray-100 pt-4">
              <div>
                <label
                  htmlFor="max-file-mb"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  Batas Ukuran File Global (MB)
                </label>
                <input
                  id="max-file-mb"
                  type="number"
                  value={maxFileMb}
                  onChange={(e) => setMaxFileMb(e.target.value)}
                  className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs text-gray-800 focus:border-[#F26522] focus:outline-none"
                />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-700 mb-1">
                  Format File Diizinkan
                </p>
                <div className="h-9 flex items-center rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs font-mono text-gray-600">
                  .mp3, .wav, .m4a, .mp4, .webm
                </div>
              </div>
            </div>
          </div>

          <div className={`${CARD} lg:col-span-6`}>
            <h2 className="text-sm font-bold text-gray-900 mb-3">
              Latensi Endpoint Layanan (ms)
            </h2>
            <div className="h-[155px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={latencyData} barSize={28}>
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
                    formatter={(v) => [`${String(v ?? 0)} ms`, "Latensi"]}
                    contentStyle={{
                      fontSize: "12px",
                      borderRadius: "10px",
                      border: "1px solid #E5E7EB",
                    }}
                  />
                  <Bar dataKey="ms" fill="#1B4965" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Status Kesehatan API &amp; Webhook
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SERVICE_HEALTH.map((svc) => (
              <div
                key={svc.id}
                className="flex items-center justify-between rounded-lg border border-gray-200 p-3.5"
              >
                <div>
                  <p className="text-xs font-bold text-gray-900">
                    {svc.service}
                  </p>
                  <p className="text-[11px] font-mono text-gray-500">
                    {svc.endpoint}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  <CheckCircle2 size={12} /> {svc.latencyMs}ms
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
