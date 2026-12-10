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
import { Pause, Play } from "lucide-react";
import {
  fetchSuperadminScheduler,
  runSuperadminCronNow,
  toggleSuperadminCron,
} from "@/lib/superadmin-api";
import type { CronJobConfig, ReminderDeliveryLog } from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function SchedulerPageClient() {
  const [crons, setCrons] = useState<readonly CronJobConfig[]>([]);
  const [timezoneSeries, setTimezoneSeries] = useState<
    readonly { readonly zona: string; readonly email: number; readonly slack: number; readonly wa: number }[]
  >([]);
  const [deliveryLogs, setDeliveryLogs] = useState<
    readonly ReminderDeliveryLog[]
  >([]);
  const [runMessage, setRunMessage] = useState<string | null>(null);

  const reloadScheduler = useCallback(async () => {
    const res = await fetchSuperadminScheduler();
    if (res.success && res.data) {
      setCrons(res.data.crons);
      setTimezoneSeries(res.data.timezoneSeries);
      setDeliveryLogs(res.data.deliveryLogs);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchSuperadminScheduler()
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        setCrons(res.data.crons);
        setTimezoneSeries(res.data.timezoneSeries);
        setDeliveryLogs(res.data.deliveryLogs);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const togglePause = async (id: string) => {
    const res = await toggleSuperadminCron(id);
    if (res.success) {
      await reloadScheduler();
    }
  };

  const triggerManual = async (cron: CronJobConfig | undefined) => {
    if (!cron) return;
    const res = await runSuperadminCronNow(cron.id);
    if (res.success) {
      setRunMessage(
        res.data?.message ??
          res.message ??
          `Cron ${cron.code} berhasil dijalankan.`,
      );
      await reloadScheduler();
    }
  };

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Penjadwal Cron & Pengingat"
        breadcrumb="Penjadwal Cron"
        primaryCtaLabel="Jalankan WF-3 Sekarang"
        onPrimaryCtaClick={() => triggerManual(crons[0])}
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        {runMessage ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            {runMessage}
          </div>
        ) : null}

        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Distribusi Pengiriman Pengingat To-Do (WF-3) per Zona Waktu
          </h2>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[...timezoneSeries]} barSize={22}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F1F5F9"
                />
                <XAxis
                  dataKey="zona"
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
                  dataKey="email"
                  name="Email"
                  stackId="z"
                  fill="#1B4965"
                  radius={[0, 0, 4, 4]}
                />
                <Bar dataKey="slack" name="Slack" stackId="z" fill="#F26522" />
                <Bar
                  dataKey="wa"
                  name="WhatsApp"
                  stackId="z"
                  fill="#10B981"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {crons.map((c) => (
            <div
              key={c.id}
              className={`${CARD} flex flex-col justify-between gap-3`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="rounded bg-orange-50 px-2 py-0.5 font-mono text-[11px] font-bold text-[#F26522]">
                    {c.code}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      c.isPaused
                        ? "bg-amber-50 text-amber-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {c.isPaused ? "Dijeda" : "Aktif"}
                  </span>
                </div>
                <p className="text-xs font-bold text-gray-900">{c.name}</p>
                <p className="mt-1 text-[11px] text-gray-500">
                  {c.scheduleLabel}
                </p>
                <p className="mt-1 text-[11px] text-gray-400">
                  {c.timezoneBreakdown} · Eksekusi hari ini: {c.sentToday}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-gray-100 pt-3 gap-2">
                <button
                  type="button"
                  onClick={() => togglePause(c.id)}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-gray-200 py-1.5 text-[11px] font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  {c.isPaused ? <Play size={11} /> : <Pause size={11} />}
                  {c.isPaused ? "Lanjutkan" : "Jeda"}
                </button>
                <button
                  type="button"
                  onClick={() => triggerManual(c)}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-[#F26522] py-1.5 text-[11px] font-bold text-white hover:bg-[#dc5618] cursor-pointer"
                >
                  <Play size={11} /> Jalankan
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Log Pengiriman Pengingat Terbaru (reminder_logs)
          </h2>
          {deliveryLogs.length === 0 ? (
            <p className="py-8 text-center text-xs text-gray-400">
              Belum ada pengiriman pengingat tercatat. Klik &quot;Jalankan WF-3 Sekarang&quot; untuk memicu pengingat To-Do aktif.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-[11px] font-bold uppercase text-gray-500">
                    <th className="pb-2.5">Workspace</th>
                    <th className="pb-2.5">PIC</th>
                    <th className="pb-2.5">Kanal</th>
                    <th className="pb-2.5">Zona</th>
                    <th className="pb-2.5">Waktu</th>
                    <th className="pb-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {deliveryLogs.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 font-bold text-gray-900">
                        {r.workspace}
                      </td>
                      <td className="py-3 text-gray-600">{r.picEmail}</td>
                      <td className="py-3 text-gray-700">{r.channel}</td>
                      <td className="py-3 text-gray-600">{r.timezone}</td>
                      <td className="py-3 text-gray-500">{r.sentAt}</td>
                      <td className="py-3 text-right">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            r.status === "Terkirim"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-600"
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
