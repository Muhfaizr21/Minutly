"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AudioLines,
  CheckCircle2,
  Play,
  Sparkles,
  Workflow,
  X,
} from "lucide-react";
import { SCENIC_ASSETS } from "@/lib/landing-data";
import { Button } from "@/components/ui/Button";

export function FloatingTrailerPill({
  onOpen,
}: {
  readonly onOpen: () => void;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const min = window.innerHeight * 2.1;
      const max = document.body.scrollHeight - window.innerHeight * 1.9;
      const y = window.scrollY;
      setVisible(y > min && y < max);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 lg:block">
      <div
        className={`transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          visible
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <div className="flex items-center gap-2 rounded-xl bg-clickable p-1 shadow-overlay">
          <button
            type="button"
            onClick={onOpen}
            className="group flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-lg transition-colors cursor-pointer font-semibold text-sm text-primary hover:bg-hovered"
          >
            <span className="relative h-8 w-12 overflow-hidden rounded-md bg-ink-900">
              <img
                src={SCENIC_ASSETS.trailerThumb}
                alt=""
                className="h-full w-full object-cover opacity-85 transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute inset-0 flex items-center justify-center text-white">
                <Play size={13} className="fill-current" />
              </span>
            </span>
            <span>Lihat demo 60 detik</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function TrailerModal({
  isOpen,
  onClose,
}: {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const steps = [
    {
      title: "1. Upload via Presigned URL / Browser Mic",
      desc: "File audio/video langsung diunggah ke Object Storage S3/R2 tanpa membebani API server.",
      icon: AudioLines,
      badge: "< 1.5s",
    },
    {
      title: "2. STT + Speaker Diarization & AI Extraction",
      desc: "Pipeline WF-1 n8n memisahkan pembicara ID/EN, menyusun Ringkasan Eksekutif, Keputusan, & Action Items.",
      icon: Sparkles,
      badge: "Structured JSON",
    },
    {
      title: "3. Kanban To-Do & Distribusi Multi-Kanal",
      desc: "Otomatis masuk ke halaman To-Do, Notion, Google Docs, Slack, Trello, & Cron Reminder 08:00 WIB.",
      icon: Workflow,
      badge: "Auto-Sync",
    },
  ] as const;

  return (
    <AnimatePresence>
      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink-900/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Tur Interaktif Minutly"
            className="relative z-10 w-full max-w-[680px] overflow-hidden rounded-2xl bg-page shadow-2xl"
          >
            {/* Scenic Header */}
            <div className="relative h-44 overflow-hidden bg-[#190922] p-6 flex flex-col justify-between text-inverse">
              <img
                src={SCENIC_ASSETS.heroPoster}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-55"
              />
              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-md">
                  Interactive Pipeline Walkthrough
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup modal"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="relative z-10">
                <h3 className="font-heading text-2xl font-medium">
                  Dari Rekaman Rapat ke Eksekusi Tim dalam 60 Detik
                </h3>
              </div>
            </div>

            {/* Pipeline Steps */}
            <div className="p-6 flex flex-col gap-3.5">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="flex items-start gap-3.5 rounded-xl bg-white p-4 shadow-border-subtle"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-700">
                      <Icon size={19} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-primary">
                          {step.title}
                        </p>
                        <span className="rounded-md bg-foundation px-2 py-0.5 text-[10px] font-bold text-secondary">
                          {step.badge}
                        </span>
                      </div>
                      <p className="mt-1 text-xs sm:text-sm text-secondary leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}

              <div className="mt-2 flex items-center justify-between gap-3 pt-2 border-t border-border-default">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 size={14} />
                  <span>Gratis 60 menit transkripsi setiap bulan</span>
                </span>
                <Button variant="primary" size="md" onClick={onClose}>
                  Coba Sekarang
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
