"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  AudioLines,
  Check,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  FileText,
  Mail,
  MessageSquare,
  Mic,
  Send,
  Sparkles,
  UserCheck,
  Video,
  Workflow,
} from "lucide-react";
import {
  DISTRIBUTION_PREVIEWS,
  SPEAKER_TRANSCRIPT_ITEMS,
} from "@/lib/landing-data";
import { Button } from "@/components/ui/Button";

const TEMPLATE_PRESETS = [
  {
    id: "standup",
    label: "Weekly Standup",
    prompt:
      "Proses rekaman Weekly Product Sync (48m, Bahasa ID/EN) menjadi ringkasan 4 poin, keputusan arsitektur, dan Action Items lengkap PIC.",
    summaryTitle: "Ringkasan Eksekutif — Weekly Product Sync",
    bullets: [
      "Presigned URL S3/R2 dikunci untuk seluruh upload file >25MB.",
      "Kontrak header X-Minutly-Secret aktif antara Golang MVC & n8n.",
    ],
    tasks: [
      { pic: "Budi", task: "Deploy endpoint callback n8n", due: "Kamis" },
      { pic: "Nadia", task: "Finalisasi preset custom template", due: "Jumat" },
      { pic: "Clara", task: "QA Kanban To-Do & Sync Badge", due: "Senin" },
    ],
  },
  {
    id: "sales",
    label: "Sales Discovery",
    prompt:
      "Ekstrak kebutuhan klien PT Maju Jaya, keberatan utama, estimasi paket Team 600 menit, dan jadwal kirim proposal komersial.",
    summaryTitle: "Notulen Klien — Discovery PT Maju Jaya",
    bullets: [
      "Kebutuhan 45 kursi Workspace dengan Auto-Sync ke Notion & Slack.",
      "Wajib isolasi token OAuth terenkripsi AES-256 di database.",
    ],
    tasks: [
      { pic: "Dimas", task: "Kirim proposal paket Team + SLA", due: "Jumat 15:00" },
      { pic: "Budi", task: "Siapkan dokumen arsitektur keamanan", due: "Senin" },
    ],
  },
  {
    id: "oneonone",
    label: "1-on-1 Coaching",
    prompt:
      "Rangkum diskusi 1-on-1 bulanan menjadi evaluasi progres sprint, hambatan teknis yang perlu dibantu, dan target pengembangan 2 minggu.",
    summaryTitle: "Catatan 1-on-1 — Evaluasi & Action Plan",
    bullets: [
      "Kecepatan review PR meningkat 30% selama dua sprint terakhir.",
      "Fokus berikutnya: otomasi retry job pada Pipeline Monitor.",
    ],
    tasks: [
      { pic: "Arif", task: "Pairing sesi optimasi query Postgres", due: "Rabu" },
      { pic: "Rani", task: "Jadwalkan showcase internal tim", due: "Jumat Depan" },
    ],
  },
] as const;

export function MeetingTemplatePromptVisual() {
  const [selectedId, setSelectedId] = useState<string>(TEMPLATE_PRESETS[0].id);
  const current =
    TEMPLATE_PRESETS.find((p) => p.id === selectedId) ?? TEMPLATE_PRESETS[0];

  return (
    <div className="mx-auto flex h-full w-full max-w-[920px] flex-col justify-between gap-5 rounded-2xl bg-page p-4 sm:p-6 shadow-border-default">
      {/* Template Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-default pb-3.5">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
          {TEMPLATE_PRESETS.map((preset) => {
            const active = preset.id === selectedId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedId(preset.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-ink-800 text-white shadow-sm"
                    : "bg-foundation text-secondary hover:bg-hovered-strong hover:text-primary"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-orange-700 ring-1 ring-inset ring-orange-200">
          <AudioLines size={13} />
          <span>ID / EN Code-Switching</span>
        </span>
      </div>

      {/* Prompt Bar */}
      <div className="flex items-center justify-between gap-3 rounded-xl bg-foundation px-4 py-3 shadow-border-subtle">
        <p className="text-xs sm:text-sm font-medium text-primary leading-relaxed">
          {current.prompt}
        </p>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-800 text-white">
          <ArrowUp size={15} />
        </span>
      </div>

      {/* Generated Structured Output Preview */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.24 }}
          className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr] gap-4"
        >
          {/* Executive Summary & Decisions */}
          <div className="rounded-xl bg-white p-4 shadow-border-subtle flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                Notulen Terstruktur
              </span>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                Completed · 1.9s
              </span>
            </div>
            <h4 className="font-heading text-base font-medium text-primary">
              {current.summaryTitle}
            </h4>
            <ul className="flex flex-col gap-1.5 text-xs sm:text-sm text-secondary">
              {current.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Extracted Action Items */}
          <div className="rounded-xl bg-white p-4 shadow-border-subtle flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-700">
                Action Items ({current.tasks.length})
              </span>
              <span className="text-[11px] font-semibold text-muted">
                Auto-convert Due Date
              </span>
            </div>

            <div className="flex flex-col gap-2 mt-0.5">
              {current.tasks.map((t) => (
                <div
                  key={t.task}
                  className="flex items-center justify-between gap-2 rounded-lg bg-foundation px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2
                      size={14}
                      className="shrink-0 text-emerald-600"
                    />
                    <span className="truncate font-semibold text-primary">
                      {t.task}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-ink-700 shadow-border-subtle">
                      {t.pic}
                    </span>
                    <span className="text-[10px] font-bold text-orange-700">
                      {t.due}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function SpeakerDiarizationVisual() {
  const [sourceFilter, setSourceFilter] = useState<
    "all" | "zoom" | "audio" | "transcript"
  >("all");
  const [renamedSpeakers, setRenamedSpeakers] = useState(true);

  const visibleItems =
    sourceFilter === "all"
      ? SPEAKER_TRANSCRIPT_ITEMS
      : SPEAKER_TRANSCRIPT_ITEMS.filter((item) => item.source === sourceFilter);

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 rounded-2xl bg-page p-4 shadow-border-default">
      {/* Header & Source Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className="text-sm font-bold text-primary">Sprint Q4 Sync</p>
          <button
            type="button"
            onClick={() => setRenamedSpeakers((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-700 ring-1 ring-inset ring-purple-200 cursor-pointer hover:bg-purple-100 transition-colors"
          >
            <UserCheck size={11} />
            <span>{renamedSpeakers ? "Nama Asli Aktif" : "Rename Speaker"}</span>
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-foundation p-1">
          {(
            [
              { id: "all", label: "Semua" },
              { id: "zoom", label: "Meet" },
              { id: "audio", label: "Audio" },
              { id: "transcript", label: "Teks" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSourceFilter(tab.id)}
              className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                sourceFilter === tab.id
                  ? "bg-white text-primary shadow-sm"
                  : "text-secondary hover:text-primary"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Metric Strip */}
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-foundation p-2.5 text-center">
        <div>
          <span className="block text-[10px] font-semibold text-muted">
            Durasi Audio
          </span>
          <span className="text-sm font-extrabold text-primary">42.5 mnt</span>
        </div>
        <div>
          <span className="block text-[10px] font-semibold text-muted">
            Pembicara
          </span>
          <span className="text-sm font-extrabold text-primary">4 Orang</span>
        </div>
        <div>
          <span className="block text-[10px] font-semibold text-muted">
            Action Items
          </span>
          <span className="text-sm font-extrabold text-emerald-700">8 Tugas</span>
        </div>
      </div>

      {/* Speaker Diarization Cards */}
      <div className="flex flex-col gap-2 overflow-hidden">
        {visibleItems.slice(0, 3).map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-1 rounded-xl bg-white p-3 shadow-border-subtle transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-lg text-[10px] font-extrabold ${item.avatarColor}`}
                >
                  {item.speakerName.slice(0, 2).toUpperCase()}
                </span>
                <span className="text-xs font-bold text-primary">
                  {renamedSpeakers ? item.speakerName : item.speakerLabel}
                </span>
                <span className="text-[10px] text-muted hidden sm:inline">
                  · {item.role}
                </span>
              </div>

              <span className="inline-flex items-center gap-1 rounded-md bg-ink-100 px-1.5 py-0.5 text-[10px] font-bold text-ink-700">
                <Clock size={10} />
                {item.timestamp}
              </span>
            </div>
            <p className="text-xs text-secondary line-clamp-2 leading-relaxed">
              {item.summary}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function N8nDistributionReviewVisual() {
  const [sentAll, setSentAll] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeItem = DISTRIBUTION_PREVIEWS[selectedIndex];

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 rounded-2xl bg-page p-4 shadow-border-default">
      {/* Mini Fanned Channel Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
        {DISTRIBUTION_PREVIEWS.map((item, index) => {
          const active = index === selectedIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedIndex(index);
                setSentAll(false);
              }}
              className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                active
                  ? "bg-white text-primary shadow-border-default"
                  : "bg-foundation text-secondary hover:text-primary"
              }`}
            >
              {item.channel}
            </button>
          );
        })}
      </div>

      {/* Agent Message Bubble */}
      <div className="rounded-xl bg-foundation px-3.5 py-2.5 text-xs text-secondary leading-relaxed">
        <span className="font-bold text-primary">Minutly n8n Worker: </span>
        Payload notulen & daftar To-Do sudah siap. Tinjau format di bawah atau
        langsung distribusikan otomatis.
      </div>

      {/* Approval Card */}
      <div className="flex flex-col gap-2.5 rounded-xl bg-white p-3.5 shadow-border-default">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-primary">
              {activeItem.channel}
            </span>
            <span className="ml-2 text-[11px] text-muted">
              {activeItem.target}
            </span>
          </div>
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            {activeItem.totalTasks}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {activeItem.badges.map((badge) => (
            <span
              key={badge}
              className="rounded-md bg-foundation px-2 py-0.5 text-[10px] font-bold text-secondary"
            >
              {badge}
            </span>
          ))}
        </div>

        <div className="rounded-lg border border-border-default bg-page p-2.5 text-xs text-secondary leading-relaxed">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
              Preview Payload
            </span>
            <span className="text-[11px] font-bold text-primary">
              {activeItem.highlightTarget}
            </span>
          </div>
          {activeItem.messagePreview}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setSentAll(false)}
          >
            Tahan dulu
          </Button>
          <Button
            variant="primary"
            size="sm"
            className="flex-1"
            onClick={() => setSentAll(true)}
          >
            {sentAll ? (
              <>
                <Check size={13} />
                <span>Terkirim ke 5 integrasi!</span>
              </>
            ) : (
              <>
                <Send size={12} />
                <span>Kirim ke semua 5 kanal</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function PlatformsIntegrationStrip() {
  const platforms = [
    { name: "Notion", icon: FileText },
    { name: "Google Docs", icon: FileSpreadsheet },
    { name: "Slack", icon: MessageSquare },
    { name: "Trello & Linear", icon: Sparkles },
    { name: "Zoom & Meet", icon: Video },
    { name: "Browser Mic", icon: Mic },
    { name: "n8n Webhook", icon: Workflow },
    { name: "Email & WA", icon: Mail },
  ] as const;

  return (
    <div className="border-t border-border-default pt-8 flex flex-col items-center gap-4">
      <h4 className="font-heading font-medium text-h4 text-primary text-center">
        Terhubung otomatis ke seluruh aplikasi kerja utama
      </h4>
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        {platforms.map((item) => {
          const Icon = item.icon;
          return (
            <span
              key={item.name}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-secondary shadow-border-subtle transition-transform duration-200 hover:-translate-y-0.5 hover:text-primary"
            >
              <Icon size={15} className="text-ink-700" />
              <span>{item.name}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
