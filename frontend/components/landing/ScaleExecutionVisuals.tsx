"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Bell,
  CalendarClock,
  Check,
  CheckCircle2,
  Play,
  RefreshCw,
  Workflow,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const TIMESTAMP_REPLIES = [
  { text: "Siap, endpoint selesai Kamis!", badge: "Budi · 08:14", rot: -3 },
  { text: "Masuk ke kolom In Progress", badge: "Nadia · 19:42", rot: 2 },
  { text: "Proposal PT Maju terkirim", badge: "Dimas · 31:10", rot: -2 },
  { text: "Kanban & Notion sudah sync", badge: "n8n · Auto", rot: 3 },
  { text: "Reminder 08:00 WIB terjadwal", badge: "Cron · H-1", rot: -1 },
] as const;

export function TimestampedResponseVisual() {
  return (
    <div className="mx-auto grid h-full w-full max-w-[920px] grid-cols-1 md:grid-cols-[0.9fr_1.2fr] gap-5 rounded-2xl bg-page p-5 sm:p-7 shadow-border-default items-center">
      {/* Left 8x / 3x Big Editorial Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-1 gap-4">
        <div className="rounded-2xl bg-white p-5 shadow-border-subtle">
          <div className="font-heading text-4xl md:text-5xl font-medium text-primary leading-none">
            8<span className="text-orange-600">x</span>
          </div>
          <p className="mt-2 text-sm font-bold text-primary">
            Tindak lanjut lebih cepat
          </p>
          <p className="text-xs text-muted">vs. merangkum rapat manual</p>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-border-subtle">
          <div className="font-heading text-4xl md:text-5xl font-medium text-primary leading-none">
            3<span className="text-purple-600">x</span>
          </div>
          <p className="mt-2 text-sm font-bold text-primary">
            Akurasi kepatuhan deadline
          </p>
          <p className="text-xs text-muted">berkat bukti timestamp audio</p>
        </div>
      </div>

      {/* Right Audio-Timestamped Commitment Stream */}
      <div className="flex flex-col gap-3">
        <div className="rounded-2xl bg-ink-800 p-4 text-inverse shadow-lg">
          <div className="flex items-center justify-between text-xs text-inverse-muted mb-1.5">
            <span className="inline-flex items-center gap-1.5 font-bold text-orange-300">
              <Play size={12} className="fill-current" />
              <span>Cuplikan Rekaman · 14:22</span>
            </span>
            <span>Speaker Diarization</span>
          </div>
          <p className="text-sm font-medium leading-relaxed">
            “Tolong pastikan kontrak Presigned URL, daftar PIC To-Do, dan push
            otomatis ke Notion & Trello beres sebelum Jumat sore ya.”
          </p>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {TIMESTAMP_REPLIES.map((reply, idx) => (
            <motion.div
              key={reply.text}
              initial={{ opacity: 0, y: 14, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08, duration: 0.35 }}
              style={{ rotate: `${reply.rot}deg` }}
              className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-border-default hover:scale-105 transition-transform"
            >
              <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
              <span className="text-xs font-bold text-primary">
                {reply.text}
              </span>
              <span className="rounded-md bg-foundation px-1.5 py-0.5 text-[10px] font-bold text-secondary">
                {reply.badge}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ActionCenterOverdueVisual() {
  const [selectedChoice, setSelectedChoice] = useState<"A" | "B" | "C">("A");

  const choices = [
    {
      key: "A" as const,
      title: "Kirim reminder ke PIC yang overdue",
      desc: "n8n mengirim pengingat Email, Slack & WhatsApp beserta link detik audio",
      icon: Bell,
    },
    {
      key: "B" as const,
      title: "Perpanjang due date selama 2 hari",
      desc: "Menyesuaikan jadwal sprint sambil menjaga sinkronisasi papan Kanban",
      icon: CalendarClock,
    },
    {
      key: "C" as const,
      title: "Delegasikan ulang PIC di Workspace...",
      desc: "Pindahkan penanggung jawab tugas ke anggota tim lain dengan 1 klik",
      icon: Workflow,
    },
  ];

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 rounded-2xl bg-page p-4 shadow-border-default">
      {/* Workspace To-Do Snapshot */}
      <div className="rounded-xl bg-foundation p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-primary">
            Sprint Q4 · Action Center
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
            <AlertCircle size={11} />
            Perlu Tindakan
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-lg bg-white p-2 shadow-border-subtle">
            <span className="font-extrabold text-primary">21</span>
            <p className="text-[10px] text-muted">Total To-Do</p>
          </div>
          <div className="rounded-lg bg-white p-2 shadow-border-subtle">
            <span className="font-extrabold text-emerald-700">15</span>
            <p className="text-[10px] text-muted">Done / Synced</p>
          </div>
          <div className="rounded-lg bg-white p-2 shadow-border-subtle">
            <span className="font-extrabold text-orange-600">3</span>
            <p className="text-[10px] text-muted">Overdue H+1</p>
          </div>
        </div>
      </div>

      {/* Interactive A/B/C Prompt Card */}
      <div className="flex flex-col gap-2 rounded-xl bg-white p-3.5 shadow-border-default">
        <div>
          <p className="text-xs font-bold text-primary">
            3 Action Items melewati tenggat waktu hari ini
          </p>
          <p className="text-[11px] text-muted">
            Apa tindakan otomatis yang ingin dijalankan?
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          {choices.map((item) => {
            const active = selectedChoice === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setSelectedChoice(item.key)}
                className={`flex items-start gap-2.5 rounded-lg border p-2 text-left transition-all cursor-pointer ${
                  active
                    ? "border-ink-700 bg-foundation shadow-sm"
                    : "border-border-default bg-white hover:bg-hovered"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-extrabold ${
                    active
                      ? "bg-ink-800 text-white"
                      : "bg-ink-100 text-secondary"
                  }`}
                >
                  {item.key}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-primary">{item.title}</p>
                  <p className="text-[11px] text-secondary leading-snug">
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function QuotaAndPipelineWalletVisual() {
  const [synced, setSynced] = useState(false);

  const jobs = [
    { name: "Weekly Product Sync", stage: "Completed", mins: "48m" },
    { name: "Sales Call PT Maju", stage: "Distributing", mins: "36m" },
    { name: "Architecture Review", stage: "Completed", mins: "55m" },
    { name: "Daily Standup Backend", stage: "Completed", mins: "18m" },
  ] as const;

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 rounded-2xl bg-page p-4 shadow-border-default">
      {/* Workspace & Job Monitor Chips */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-secondary">
            Live Pipeline & Kuota
          </span>
          <span className="text-[11px] font-bold text-emerald-700">
            n8n Worker Healthy
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {jobs.map((job) => (
            <div
              key={job.name}
              className="flex items-center justify-between rounded-lg bg-white px-2.5 py-2 shadow-border-subtle"
            >
              <div className="min-w-0">
                <p className="truncate text-[11px] font-bold text-primary">
                  {job.name}
                </p>
                <p className="text-[10px] text-emerald-700 font-semibold">
                  {job.stage}
                </p>
              </div>
              <span className="ml-1.5 rounded bg-foundation px-1.5 py-0.5 text-[10px] font-bold text-secondary">
                {job.mins}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Quota & Batch Sync Wallet Card */}
      <div className="rounded-xl bg-white p-4 shadow-border-default flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-xs font-semibold text-secondary">
              23 Action Items siap push
            </p>
            <p className="text-[11px] text-muted">Sisa kuota paket Pro</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-semibold text-muted">Terpakai</p>
            <p className="font-heading text-xl font-medium text-primary">
              157 / 600 mnt
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-ink-100">
          <div className="h-full w-[26%] rounded-full bg-gradient-to-r from-[#FF9147] to-[#B26BF5]" />
        </div>

        <div className="flex flex-col gap-2 pt-0.5">
          <Button
            variant="primary"
            size="md"
            className="w-full"
            onClick={() => setSynced((prev) => !prev)}
          >
            {synced ? (
              <>
                <Check size={15} />
                <span>23 Tugas Tersinkron via n8n</span>
              </>
            ) : (
              <>
                <Workflow size={15} />
                <span>Push Massal via Minutly Sync</span>
              </>
            )}
          </Button>
          <Button
            variant="secondary"
            size="md"
            className="w-full"
            onClick={() => setSynced(false)}
          >
            <RefreshCw size={14} />
            <span>Retry / Pilih Workspace Tujuan</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
