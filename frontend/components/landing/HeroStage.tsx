"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  Bell,
  CheckCircle2,
  Clock,
  Mic,
  MousePointer2,
  Plus,
  Sparkles,
  Workflow,
} from "lucide-react";
import { HERO_COPY, HERO_QUICK_PROMPTS } from "@/lib/landing-data";
import { useHeroChoreography } from "@/hooks/useHeroChoreography";
import type { HeroPhaseKey } from "@/types/landing";

function PromptWithMentions({
  text,
  isTyping,
}: {
  readonly text: string;
  readonly isTyping: boolean;
}) {
  const parts = text.split(/(@\[[^\]]*\]?)/g).filter(Boolean);

  return (
    <span className="text-primary text-[15px] md:text-lg lg:text-xl leading-relaxed whitespace-pre-wrap">
      {parts.map((part, idx) => {
        const closed = part.startsWith("@[") && part.endsWith("]");
        const open = part.startsWith("@[") && !part.endsWith("]");
        if (closed || open) {
          const clean = `@${part.slice(2, closed ? -1 : undefined)}`;
          return (
            <span
              key={`${part}-${idx}`}
              className={`rounded-md px-1 py-0.5 font-semibold text-[#2c91af] transition-colors duration-300 ${
                isTyping ? "bg-transparent" : "bg-[#d5f3fc]/60"
              }`}
            >
              {clean}
            </span>
          );
        }
        return <span key={`${part}-${idx}`}>{part}</span>;
      })}
      {isTyping ? (
        <motion.span
          animate={{ opacity: [1, 1, 0.2, 0.2, 1] }}
          transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
          className="ml-0.5 inline-block h-5 w-0.5 rounded-full bg-ink-600 align-middle"
        />
      ) : null}
    </span>
  );
}

function TranscribeFloatingCards() {
  return (
    <div className="flex items-center justify-center gap-3 md:gap-4">
      <motion.div
        initial={{ opacity: 0, y: 24, rotate: -10, scale: 0.88 }}
        animate={{ opacity: 1, y: 8, rotate: -6, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.9 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        className="w-[205px] md:w-[228px] rounded-2xl bg-white p-3.5 shadow-overlay text-left"
      >
        <p className="text-xs font-bold text-primary text-center mb-2">
          Speaker Diarization
        </p>
        <div className="flex items-center justify-between gap-2.5">
          <svg viewBox="0 0 80 80" className="h-18 w-18 shrink-0 -rotate-90">
            <circle
              cx="40"
              cy="40"
              r="26"
              fill="none"
              stroke="#EB6928"
              strokeWidth="16"
              strokeDasharray="74 164"
            />
            <circle
              cx="40"
              cy="40"
              r="26"
              fill="none"
              stroke="#EE5968"
              strokeWidth="16"
              strokeDasharray="54 164"
              strokeDashoffset="-74"
            />
            <circle
              cx="40"
              cy="40"
              r="26"
              fill="none"
              stroke="#B26BF5"
              strokeWidth="16"
              strokeDasharray="36 164"
              strokeDashoffset="-128"
            />
          </svg>
          <div className="flex flex-col gap-1.5 text-[11px] font-bold text-secondary">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#EB6928]" />
              Budi · 45%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#EE5968]" />
              Nadia · 33%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#B26BF5]" />
              Dimas · 22%
            </span>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24, rotate: 10, scale: 0.88 }}
        animate={{ opacity: 1, y: 8, rotate: 6, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.9 }}
        transition={{ type: "spring", stiffness: 320, damping: 24, delay: 0.08 }}
        className="-ml-3 w-[205px] md:w-[228px] rounded-2xl bg-white p-3.5 shadow-overlay text-left"
      >
        <p className="text-xs font-bold text-primary text-center mb-2">
          Struktur Notulen AI
        </p>
        <div className="flex items-center justify-between gap-2.5">
          <svg viewBox="0 0 80 80" className="h-18 w-18 shrink-0 -rotate-90">
            <circle
              cx="40"
              cy="40"
              r="26"
              fill="none"
              stroke="#06B6D4"
              strokeWidth="16"
              strokeDasharray="68 164"
            />
            <circle
              cx="40"
              cy="40"
              r="26"
              fill="none"
              stroke="#10B981"
              strokeWidth="16"
              strokeDasharray="58 164"
              strokeDashoffset="-68"
            />
            <circle
              cx="40"
              cy="40"
              r="26"
              fill="none"
              stroke="#3B82F6"
              strokeWidth="16"
              strokeDasharray="38 164"
              strokeDashoffset="-126"
            />
          </svg>
          <div className="flex flex-col gap-1.5 text-[11px] font-bold text-secondary">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#06B6D4]" />
              Ringkasan
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Keputusan
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#3B82F6]" />
              8 To-Do
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function ExtractFloatingCards() {
  const cards = [
    {
      id: "c1",
      title: "8 Action Items",
      sub: "Otomatis diekstrak + PIC",
      cls: "border-green-200 bg-green-50 text-green-700",
      rot: -9,
      y: 14,
      icon: CheckCircle2,
    },
    {
      id: "c2",
      title: "Budi · Kamis 17:00",
      sub: "Presigned URL · 08:14",
      cls: "border-orange-200 bg-orange-50 text-orange-700 z-10",
      rot: -3,
      y: -10,
      icon: Clock,
    },
    {
      id: "c3",
      title: "Nadia · Jumat",
      sub: "Kunci Scope MVP · 19:42",
      cls: "border-ink-200 bg-white text-blue-700 z-10",
      rot: 3,
      y: -10,
      icon: Mic,
    },
    {
      id: "c4",
      title: "Kanban Tersinkron",
      sub: "0 blocker terlewat...",
      cls: "border-emerald-200 bg-emerald-50 text-emerald-700 hidden sm:flex",
      rot: 9,
      y: 14,
      icon: Sparkles,
    },
  ] as const;

  return (
    <div className="flex items-center justify-center gap-2">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 28, scale: 0.86, rotate: 0 }}
            animate={{ opacity: 1, y: card.y, scale: 1, rotate: card.rot }}
            exit={{ opacity: 0, y: 18, scale: 0.88 }}
            transition={{
              type: "spring",
              stiffness: 340,
              damping: 22,
              delay: index * 0.05,
            }}
            className={`min-w-[148px] md:min-w-[172px] rounded-xl border p-3 shadow-overlay text-left ${card.cls}`}
          >
            <div className="flex items-start gap-2">
              <Icon size={15} className="mt-0.5 shrink-0" />
              <div>
                <div className="text-xs md:text-sm font-bold leading-tight">
                  {card.title}
                </div>
                <div className="mt-0.5 text-[11px] text-secondary font-medium">
                  {card.sub}
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function DistributeFloatingCards() {
  return (
    <div className="flex items-center justify-center gap-3">
      <motion.div
        initial={{ opacity: 0, y: 24, rotate: -6, scale: 0.9 }}
        animate={{ opacity: 1, y: 8, rotate: -5, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.9 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        className="w-[170px] rounded-2xl bg-white p-3.5 shadow-overlay text-left"
      >
        <p className="text-[11px] font-bold text-secondary">Sync via n8n</p>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="text-2xl font-extrabold text-primary">1.8s</span>
          <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
            5 Kanal
          </span>
        </div>
        <p className="mt-1 text-[11px] text-muted">
          Notion · Slack · Trello · Docs
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24, rotate: 5, scale: 0.9 }}
        animate={{ opacity: 1, y: 6, rotate: 5, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.9 }}
        transition={{ type: "spring", stiffness: 320, damping: 24, delay: 0.07 }}
        className="w-[215px] rounded-2xl bg-white p-3.5 shadow-overlay text-left"
      >
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold text-secondary">
            Cron Reminder 08:00
          </p>
          <Bell size={13} className="text-purple-600" />
        </div>
        <div className="mt-2 flex items-end gap-1.5 h-11">
          {[38, 54, 72, 94].map((val, i) => (
            <div key={val} className="flex-1 flex flex-col items-center gap-1">
              <motion.div
                initial={{ height: 6 }}
                animate={{ height: `${Math.round(val * 0.42)}px` }}
                transition={{ duration: 0.45, delay: 0.1 + i * 0.06 }}
                className="w-full rounded-t-sm bg-gradient-to-t from-[#B26BF5] to-[#FF9147]"
              />
            </div>
          ))}
        </div>
        <p className="mt-1 text-[10px] font-semibold text-emerald-700">
          94% To-Do selesai tepat waktu
        </p>
      </motion.div>
    </div>
  );
}

function PhaseFloatingStage({ phase }: { readonly phase: HeroPhaseKey }) {
  return (
    <div className="relative h-[126px] md:h-[142px] w-full flex items-end justify-center pb-3 pointer-events-none">
      <AnimatePresence mode="wait">
        {phase === "transcribe" ? (
          <TranscribeFloatingCards key="transcribe" />
        ) : null}
        {phase === "extract" ? <ExtractFloatingCards key="extract" /> : null}
        {phase === "distribute" ? (
          <DistributeFloatingCards key="distribute" />
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function HeroStage() {
  const {
    phase,
    activePromptConfig,
    typedPrompt,
    isTyping,
    cursorStep,
    selectPhase,
  } = useHeroChoreography(HERO_QUICK_PROMPTS);

  const tilt = activePromptConfig?.tilt ?? { rotateX: 3, rotateY: -1.5 };

  return (
    <div
      className="relative mx-auto mt-4 w-full max-w-[680px] px-2 sm:px-0"
      style={{ perspective: "1200px" }}
    >
      <motion.div
        animate={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }}
        transition={{ type: "spring", stiffness: 160, damping: 22 }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative flex flex-col items-center"
      >
        {/* 3D Floating Cards Stage above Composer */}
        <PhaseFloatingStage phase={phase} />

        {/* AI Prompt Composer Box */}
        <div className="relative w-full">
          {/* Dynamic Phase Aura Glow */}
          <motion.div
            animate={{ opacity: activePromptConfig ? 1 : 0 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-none absolute -inset-0.5 -z-10 rounded-[24px]"
            style={{
              border: activePromptConfig
                ? `2px solid ${activePromptConfig.borderColor}`
                : "2px solid transparent",
              boxShadow: activePromptConfig
                ? `0 0 18px ${activePromptConfig.glowColor}, 0 0 36px ${activePromptConfig.glowStrongColor}`
                : "none",
            }}
          />

          <div className="w-full rounded-2xl lg:rounded-[24px] overflow-hidden shadow-[0px_0px_0px_3px_rgba(255,255,255,0.2),0px_0px_0px_1px_rgba(255,255,255,0.32)] lg:shadow-[0px_0px_0px_5px_rgba(255,255,255,0.2),0px_0px_0px_1px_rgba(255,255,255,0.32)]">
            <div className="w-full bg-white/97 lg:bg-white/95 backdrop-blur-sm rounded-2xl flex flex-col text-left">
              <div className="w-full overflow-hidden min-h-[76px] lg:min-h-[84px] px-4 pt-3.5 pb-2.5 lg:px-5 lg:pt-4 lg:pb-3">
                {typedPrompt ? (
                  <PromptWithMentions text={typedPrompt} isTyping={isTyping} />
                ) : (
                  <span className="text-muted text-base lg:text-xl leading-relaxed">
                    {HERO_COPY.composerPlaceholder}
                  </span>
                )}
              </div>

              {/* Composer Toolbar */}
              <div className="flex items-center justify-between pb-2 pl-2.5 pr-2 lg:pb-2.5 lg:pl-3.5 lg:pr-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Tambah rekaman atau transkrip"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-hovered hover:text-secondary transition-colors cursor-pointer"
                  >
                    <Plus size={17} />
                  </button>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-ink-100 px-2.5 py-1 text-xs font-bold text-secondary">
                    <Workflow size={13} className="text-orange-600" />
                    <span>{HERO_COPY.composerBadge}</span>
                  </span>
                </div>

                <button
                  type="button"
                  aria-label="Jalankan perintah Minutly"
                  onClick={() => {
                    const nextIdx =
                      phase === "transcribe"
                        ? 1
                        : phase === "extract"
                          ? 2
                          : 0;
                    selectPhase(HERO_QUICK_PROMPTS[nextIdx].key);
                  }}
                  className="flex h-8 w-8 lg:h-9 lg:w-9 items-center justify-center rounded-xl bg-ink-800 text-white shadow-border-default hover:bg-ink-900 active:scale-95 transition-all cursor-pointer"
                >
                  <ArrowUp size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Quick-Prompt Phase Pills + Guided Animated Cursor */}
        <div className="relative mt-3.5 flex flex-wrap items-center justify-center gap-2">
          {HERO_QUICK_PROMPTS.map((item, idx) => {
            const isActive = phase === item.key;
            return (
              <div key={item.key} className="relative">
                <button
                  type="button"
                  onMouseEnter={() => selectPhase(item.key)}
                  onClick={() => selectPhase(item.key)}
                  className={`px-3 py-1.5 lg:px-3.5 lg:py-1.5 text-xs sm:text-sm font-semibold rounded-xl border transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-white text-primary border-white shadow-lg scale-[1.03]"
                      : "bg-white/12 text-inverse border-white/20 backdrop-blur-md hover:bg-white/20"
                  }`}
                >
                  {item.label}
                </button>

                <AnimatePresence>
                  {cursorStep === idx ? (
                    <motion.span
                      layoutId="hero-guided-cursor"
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.7 }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 24,
                      }}
                      className="pointer-events-none absolute -bottom-5 right-1 z-30 flex items-center gap-1 rounded-full bg-ink-900 px-2 py-0.5 text-[10px] font-bold text-white shadow-lg ring-1 ring-white/30"
                    >
                      <MousePointer2 size={11} className="fill-orange-400 text-orange-400" />
                      <span>Minutly</span>
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
