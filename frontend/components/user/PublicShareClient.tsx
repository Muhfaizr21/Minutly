"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { MinutlyLogo } from "@/components/ui/MinutlyLogo";
import {
  exportMeetingToDocx,
  exportMeetingToMarkdown,
} from "@/lib/meeting-export";
import { formatDurationMmSs } from "@/lib/meeting-upload";
import { fetchPublicShare, type PublicShareResponse } from "@/lib/user-api";

interface PublicShareClientProps {
  readonly meetingId: string;
}

export function PublicShareClient({ meetingId }: PublicShareClientProps) {
  const [shareData, setShareData] = useState<PublicShareResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublicShare(meetingId)
      .then((res) => {
        if (!active) return;
        if (!res.success || !res.data) {
          setErrorMsg(
            res.error ?? "Tautan publik notulen tidak ditemukan atau tidak aktif.",
          );
          return;
        }
        setShareData(res.data);
      })
      .catch(() => {
        if (active) setErrorMsg("Gagal menghubungi server Minutly.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [meetingId]);

  const handlePinSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPinError(false);
    const res = await fetchPublicShare(meetingId, pinInput.trim());
    if (!res.success || !res.data || !res.data.pinValid) {
      setPinError(true);
      return;
    }
    setShareData(res.data);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-6 text-xs font-semibold text-gray-500">
        Memuat notulen publik...
      </div>
    );
  }

  if (errorMsg || !shareData) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
          <AlertCircle size={28} className="mx-auto text-rose-500" />
          <h1 className="mt-3 text-base font-bold text-gray-900">
            Notulen Tidak Tersedia
          </h1>
          <p className="mt-1 text-xs text-gray-500">{errorMsg}</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-xl bg-[#F26522] px-4 py-2 text-xs font-semibold text-white"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const meeting = shareData.meeting;
  const todos = shareData.todos ?? [];

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-900">
      <header className="border-b border-orange-100 bg-white px-4 py-3.5 sm:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <MinutlyLogo tone="primary" size="sm" />
            <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[10px] font-bold text-[#F26522] border border-orange-200/70">
              Read-Only Share · Berlaku {shareData.expiryLabel}
            </span>
          </div>
          <Link
            href={`/dashboard/meetings/${meetingId}`}
            className="text-xs font-semibold text-gray-600 hover:text-[#F26522]"
          >
            Buka di Workspace →
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
        {!shareData.pinValid || !meeting ? (
          <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-[#F26522]">
              <Lock size={20} />
            </span>
            <h1 className="mt-3 text-base font-bold text-gray-900">
              Notulen Ini Dilindungi PIN
            </h1>
            <p className="mt-1 text-xs text-gray-500">
              Masukkan PIN akses yang diberikan pemilik workspace untuk membaca notulen ini.
            </p>
            <form onSubmit={handlePinSubmit} className="mt-4 space-y-3">
              <input
                type="password"
                maxLength={8}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Masukkan PIN..."
                className="h-10 w-full rounded-xl border border-gray-200 px-3 text-center font-mono text-sm tracking-widest focus:border-[#F26522] focus:outline-none"
              />
              {pinError ? (
                <p className="text-xs font-semibold text-rose-600">
                  PIN tidak cocok. Silakan coba lagi.
                </p>
              ) : null}
              <button
                type="submit"
                className="w-full rounded-xl bg-[#F26522] py-2.5 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
              >
                Buka Notulen Rapat
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-2xs">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-md bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#F26522]">
                    <Sparkles size={12} /> {meeting.templateName}
                  </span>
                  <h1 className="mt-2 text-2xl font-bold text-gray-900">
                    {meeting.title}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={13} /> {meeting.dateLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} /> {meeting.durationMinutes} menit
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users size={13} /> {meeting.participants.join(", ")}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => exportMeetingToMarkdown(meeting, todos)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    <Download size={13} /> .MD
                  </button>
                  <button
                    type="button"
                    onClick={() => exportMeetingToDocx(meeting, todos)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F26522] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
                  >
                    <Download size={13} /> Unduh .DOCX
                  </button>
                </div>
              </div>

              <div className="mt-6 border-t border-gray-100 pt-5 space-y-5">
                <div>
                  <h2 className="text-sm font-bold text-gray-900">
                    Ringkasan Eksekutif
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-gray-700">
                    {meeting.summaryMd}
                  </p>
                </div>

                <div>
                  <h2 className="text-sm font-bold text-gray-900 mb-2">
                    Keputusan Rapat ({meeting.decisions.length})
                  </h2>
                  <ul className="space-y-2">
                    {meeting.decisions.map((d, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-xl bg-emerald-50/60 px-3.5 py-2.5 text-xs text-gray-800"
                      >
                        <CheckCircle2
                          size={14}
                          className="mt-0.5 shrink-0 text-emerald-600"
                        />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h2 className="text-sm font-bold text-gray-900 mb-2">
                    Action Items ({todos.length})
                  </h2>
                  <div className="space-y-2">
                    {todos.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50/70 px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-gray-900">
                            {t.title}
                          </p>
                          <p className="text-[11px] text-gray-500">
                            PIC: {t.assigneeName} · Status: {t.status}
                          </p>
                        </div>
                        <span className="rounded-md bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#F26522]">
                          {t.dueShortLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {shareData.showTranscript ? (
              <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-2xs">
                <h2 className="text-sm font-bold text-gray-900 mb-3">
                  Transkrip Lengkap
                </h2>
                <div className="space-y-2.5">
                  {meeting.transcript.map((seg) => (
                    <div
                      key={seg.id}
                      className="rounded-xl bg-gray-50/70 p-3 text-xs"
                    >
                      <div className="flex justify-between font-bold text-gray-900 mb-1">
                        <span>{seg.speakerName}</span>
                        <span className="font-mono text-[#F26522]">
                          {formatDurationMmSs(seg.startSec)}
                        </span>
                      </div>
                      <p className="leading-relaxed text-gray-700">
                        {seg.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white p-4 text-xs text-gray-500">
                <ShieldCheck size={15} className="text-[#F26522]" />
                Transkrip mentah disembunyikan oleh pemilik workspace untuk
                menjaga privasi.
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
