"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  FileAudio,
  FileText,
  Mic,
  Pause,
  Play,
  Square,
  UploadCloud,
  X,
} from "lucide-react";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import {
  formatDurationMmSs,
  validateMeetingMediaFile,
  validateTranscriptInput,
} from "@/lib/meeting-upload";
import type { MeetingItem, MeetingLanguage } from "@/types/user";

type InputMode = "upload" | "record" | "transcript";

export function NewMeetingModal() {
  const router = useRouter();
  const {
    isNewMeetingModalOpen,
    closeNewMeetingModal,
    templates,
    createMeeting,
    settings,
  } = useUserWorkspace();

  const [mode, setMode] = useState<InputMode>("upload");
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState<MeetingItem["tag"]>("Product");
  const [language, setLanguage] = useState<MeetingLanguage>(
    settings.defaultLanguage,
  );
  const [templateName, setTemplateName] = useState(
    templates[0]?.name ?? "General Meeting",
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [rawTranscript, setRawTranscript] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordSource, setRecordSource] = useState<"mic" | "tab">("mic");
  const [submittedMeetingId, setSubmittedMeetingId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (!isRecording) return;
    const timer = window.setInterval(() => {
      setRecordSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  useEffect(() => {
    if (!isNewMeetingModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeNewMeetingModal();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isNewMeetingModalOpen, closeNewMeetingModal]);

  if (!isNewMeetingModalOpen) return null;

  const resetAndClose = () => {
    setErrorMsg(null);
    setSubmittedMeetingId(null);
    setIsRecording(false);
    closeNewMeetingModal();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateMeetingMediaFile(file);
    if (!check.valid) {
      setErrorMsg(check.error ?? "File tidak valid.");
      setSelectedFile(null);
      return;
    }
    setErrorMsg(null);
    setSelectedFile(file);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (mode === "upload") {
      if (title.trim().length < 3) {
        setErrorMsg("Judul rapat minimal 3 karakter.");
        return;
      }
      if (!selectedFile) {
        setErrorMsg("Silakan pilih file audio/video rapat terlebih dahulu.");
        return;
      }
      const created = await createMeeting({
        title,
        tag,
        language,
        templateName,
        durationMinutes: Math.max(
          5,
          Math.min(120, Math.round(selectedFile.size / (1024 * 1024)) * 2),
        ),
        sourceType: "upload",
      });
      if (created) {
        setSubmittedMeetingId(created.id);
      } else {
        setErrorMsg("Gagal memproses rapat (cek sisa kuota, batas paket, atau mode pemeliharaan).");
      }
      return;
    }

    if (mode === "record") {
      if (title.trim().length < 3) {
        setErrorMsg("Isi judul rapat sebelum mengunggah rekaman.");
        return;
      }
      if (recordSeconds < 3) {
        setErrorMsg("Rekam minimal 3 detik sebelum mengirim ke pipeline.");
        return;
      }
      setIsRecording(false);
      const created = await createMeeting({
        title,
        tag,
        language,
        templateName,
        durationMinutes: Math.max(1, Math.ceil(recordSeconds / 60)),
        sourceType: "record",
      });
      if (created) {
        setSubmittedMeetingId(created.id);
      } else {
        setErrorMsg("Gagal memproses rekaman rapat.");
      }
      return;
    }

    const transcriptCheck = validateTranscriptInput(title, rawTranscript);
    if (!transcriptCheck.valid) {
      setErrorMsg(transcriptCheck.error ?? "Transkrip tidak valid.");
      return;
    }
    const created = await createMeeting({
      title,
      tag,
      language,
      templateName,
      durationMinutes: 15,
      sourceType: "transcript",
      rawTranscript,
    });
    if (created) {
      setSubmittedMeetingId(created.id);
    } else {
      setErrorMsg("Gagal memproses transkrip rapat.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={resetAndClose}
        className="fixed inset-0 bg-gray-900/50 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buat Rapat Baru"
        className="relative z-10 w-full max-w-[560px] rounded-2xl border border-orange-100 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              + New Meeting — Proses Notulen AI
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              Upload aman via Presigned URL ke Object Storage &amp; ekstraksi
              otomatis oleh n8n WF-1.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Tutup modal rapat baru"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {submittedMeetingId ? (
          <div className="py-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 size={24} />
            </span>
            <h3 className="mt-3 text-base font-bold text-gray-900">
              Rapat Berhasil Masuk Antrean Pipeline!
            </h3>
            <p className="mt-1 text-xs text-gray-600 max-w-md mx-auto">
              Notulen, identifikasi pembicara, dan Action Items sedang diproses
              secara asinkron melalui workflow n8n WF-1.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = submittedMeetingId;
                  resetAndClose();
                  router.push(`/dashboard/meetings/${target}`);
                }}
                className="rounded-xl bg-[#F26522] px-4 py-2 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
              >
                Lihat Detail Rapat
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {/* 3 Input Modes sesuai PRD */}
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-gray-100/80 p-1">
              {(
                [
                  {
                    id: "upload",
                    label: "Upload File",
                    icon: UploadCloud,
                  },
                  {
                    id: "record",
                    label: "Rekam Browser",
                    icon: Mic,
                  },
                  {
                    id: "transcript",
                    label: "Paste Transkrip",
                    icon: FileText,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMode(tab.id);
                      setErrorMsg(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-white text-[#F26522] shadow-xs"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    <Icon size={14} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Judul Rapat
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Weekly Product Sync"
                  className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs text-gray-900 focus:border-[#F26522] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Kategori / Tag
                </label>
                <select
                  value={tag}
                  onChange={(e) =>
                    setTag(e.target.value as MeetingItem["tag"])
                  }
                  className="h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-gray-900 focus:border-[#F26522] focus:outline-none"
                >
                  <option value="Product">Product</option>
                  <option value="Client">Client</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Marketing">Marketing</option>
                  <option value="HR">HR</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Bahasa Transkripsi
                </label>
                <select
                  value={language}
                  onChange={(e) =>
                    setLanguage(e.target.value as MeetingLanguage)
                  }
                  className="h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-gray-900 focus:border-[#F26522] focus:outline-none"
                >
                  <option value="ID">Bahasa Indonesia (ID)</option>
                  <option value="EN">English (EN)</option>
                  <option value="Auto">Auto / Campuran (ID + EN)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Template Notulen AI
                </label>
                <select
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  className="h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-gray-900 focus:border-[#F26522] focus:outline-none"
                >
                  {templates.map((tpl) => (
                    <option key={tpl.id} value={tpl.name}>
                      {tpl.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {mode === "upload" ? (
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-orange-200 bg-[#FFF9F5] p-6 text-center hover:border-[#F26522] transition-colors cursor-pointer">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 text-[#F26522]">
                  <FileAudio size={20} />
                </span>
                <p className="mt-2.5 text-xs font-semibold text-gray-900">
                  {selectedFile
                    ? selectedFile.name
                    : "Klik untuk memilih file audio/video rapat"}
                </p>
                <p className="mt-1 text-[11px] text-gray-500">
                  Mendukung .mp3, .wav, .m4a, .mp4, .webm (Maks. 250 MB)
                </p>
                <input
                  type="file"
                  accept=".mp3,.wav,.m4a,.mp4,.webm"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : null}

            {mode === "record" ? (
              <div className="rounded-2xl border border-orange-200/80 bg-[#FFF9F5] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRecordSource("mic")}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                        recordSource === "mic"
                          ? "bg-[#F26522] text-white"
                          : "bg-white text-gray-600 border border-gray-200"
                      }`}
                    >
                      Mikrofon
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecordSource("tab")}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                        recordSource === "tab"
                          ? "bg-[#F26522] text-white"
                          : "bg-white text-gray-600 border border-gray-200"
                      }`}
                    >
                      Audio Tab Meeting
                    </button>
                  </div>
                  <span className="font-mono text-sm font-bold text-gray-900">
                    {formatDurationMmSs(recordSeconds)}
                  </span>
                </div>

                <div className="flex items-center justify-center gap-3 py-2">
                  <button
                    type="button"
                    onClick={() => setIsRecording((prev) => !prev)}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer ${
                      isRecording
                        ? "bg-amber-600 hover:bg-amber-700"
                        : "bg-[#F26522] hover:bg-[#DD5718]"
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <Pause size={14} /> Jeda Rekam
                      </>
                    ) : (
                      <>
                        <Play size={14} />{" "}
                        {recordSeconds > 0 ? "Lanjutkan" : "Mulai Rekam"}
                      </>
                    )}
                  </button>
                  {recordSeconds > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setIsRecording(false);
                        setRecordSeconds(0);
                      }}
                      className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      <Square size={12} /> Reset
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {mode === "transcript" ? (
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Tempel Transkrip Mentah
                </label>
                <textarea
                  rows={5}
                  value={rawTranscript}
                  onChange={(e) => setRawTranscript(e.target.value)}
                  placeholder="Contoh: Nadia: Kita perlu selesaikan integrasi Slack hari Jumat..."
                  className="w-full rounded-xl border border-gray-200 p-3 text-xs text-gray-900 focus:border-[#F26522] focus:outline-none"
                />
              </div>
            ) : null}

            {errorMsg ? (
              <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700 border border-rose-200">
                <AlertCircle size={15} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#F26522] px-5 py-2 text-xs font-semibold text-white hover:bg-[#DD5718] shadow-xs cursor-pointer"
              >
                Proses Notulen &amp; To-Do
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
