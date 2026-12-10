"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  MessageSquare,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Search,
  Send,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";
import { AdminModal } from "@/components/superadmin/AdminModal";
import { ToggleSwitch } from "@/components/user/shared/ToggleSwitch";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import {
  exportMeetingToDocx,
  exportMeetingToMarkdown,
} from "@/lib/meeting-export";
import { formatDurationMmSs } from "@/lib/meeting-upload";
import type { ShareLinkConfig, TodoPriority } from "@/types/user";

interface MeetingDetailClientProps {
  readonly meetingId: string;
}

interface AiChatMessage {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly citeSec?: number;
}

const WAVEFORM_BARS = [
  28, 52, 40, 74, 88, 60, 44, 68, 92, 54, 36, 78, 84, 48, 64, 90, 56, 32, 70,
  86, 62, 42, 76, 94, 58, 38, 66, 82, 46, 72, 50, 34, 60, 44, 26,
] as const;

export function MeetingDetailClient({ meetingId }: MeetingDetailClientProps) {
  const searchParams = useSearchParams();
  const initialTimestamp = Number(searchParams.get("t") ?? "24");

  const {
    meetings,
    todos,
    templates,
    teamMembers,
    comments,
    shareConfigs,
    resummarizeMeeting,
    updateMeetingSummary,
    bulkRenameSpeaker,
    addMeetingComment,
    updateShareConfig,
    sendMeetingToIntegrations,
    updateTodoStatus,
    createTodo,
  } = useUserWorkspace();

  const meeting = useMemo(
    () => meetings.find((m) => m.id === meetingId) ?? meetings[0],
    [meetings, meetingId],
  );

  const meetingTodos = useMemo(
    () => todos.filter((t) => t.meetingId === meeting?.id),
    [todos, meeting],
  );

  const meetingComments = useMemo(
    () => comments.filter((c) => c.meetingId === meeting?.id),
    [comments, meeting],
  );

  const speakerTalkShare = useMemo(() => {
    const segments = meeting?.transcript ?? [];
    const counts: Record<string, number> = {};
    let total = 0;
    for (const seg of segments) {
      const dur = Math.max(5, seg.endSec - seg.startSec);
      counts[seg.speakerName] = (counts[seg.speakerName] ?? 0) + dur;
      total += dur;
    }
    return Object.entries(counts).map(([name, dur]) => ({
      name,
      pct: Math.round((dur / Math.max(1, total)) * 100),
    }));
  }, [meeting]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSec, setPlaybackSec] = useState(
    Number.isFinite(initialTimestamp) && initialTimestamp >= 0
      ? initialTimestamp
      : 24,
  );
  const [speed, setSpeed] = useState<"1x" | "1.25x" | "1.5x">("1x");
  const [editingSummary, setEditingSummary] = useState(false);
  const [summaryDraft, setSummaryDraft] = useState(meeting?.summaryMd ?? "");
  const [decisionsDraft, setDecisionsDraft] = useState(
    (meeting?.decisions ?? []).join("\n"),
  );
  const [selectedTemplate, setSelectedTemplate] = useState(
    meeting?.templateName ?? templates[0]?.name ?? "General Meeting",
  );
  const [rightTab, setRightTab] = useState<"transcript" | "ai" | "comments">(
    "transcript",
  );
  const [transcriptQuery, setTranscriptQuery] = useState("");
  const [renameFrom, setRenameFrom] = useState("Speaker 1");
  const [renameTo, setRenameTo] = useState("");
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [newTodoAssignee, setNewTodoAssignee] = useState(
    teamMembers[0]?.id ?? "",
  );
  const [newTodoPriority, setNewTodoPriority] =
    useState<TodoPriority>("Medium");
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  // Share Modal State
  const currentShareConfig: ShareLinkConfig = shareConfigs[meeting?.id ?? ""] ?? {
    enabled: true,
    expiryLabel: "30 Hari",
    showTranscript: true,
    pinCode: "",
  };
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareDraft, setShareDraft] =
    useState<ShareLinkConfig>(currentShareConfig);
  const [copiedLink, setCopiedLink] = useState(false);

  // AI Chat State
  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState<readonly AiChatMessage[]>([
    {
      id: "ai-welcome",
      role: "assistant",
      text: "Halo! Tanyakan apa saja tentang isi rapat ini — misalnya keputusan utama, hambatan, atau pembagian PIC Action Items.",
    },
  ]);

  // Comment Input State
  const [commentText, setCommentText] = useState("");
  const [attachTimestamp, setAttachTimestamp] = useState(true);

  useEffect(() => {
    if (!isPlaying || !meeting) return;
    const interval = window.setInterval(() => {
      setPlaybackSec((prev) =>
        prev >= meeting.durationSec ? 0 : prev + 1,
      );
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, meeting]);

  if (!meeting) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <p className="text-sm font-bold text-gray-900">
          Rapat tidak ditemukan
        </p>
        <Link
          href="/dashboard/meetings"
          className="mt-3 inline-block text-xs font-semibold text-[#F26522] hover:underline"
        >
          Kembali ke daftar rapat
        </Link>
      </div>
    );
  }

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    window.setTimeout(() => setFeedbackToast(null), 3500);
  };

  const uniqueSpeakers = Array.from(
    new Set(meeting.transcript.map((seg) => seg.speakerLabel)),
  );

  const filteredTranscript = meeting.transcript.filter((seg) => {
    const q = transcriptQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      seg.text.toLowerCase().includes(q) ||
      seg.speakerName.toLowerCase().includes(q)
    );
  });

  const handleSaveSummary = () => {
    const parsedDecisions = decisionsDraft
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    updateMeetingSummary(meeting.id, summaryDraft, parsedDecisions);
    setEditingSummary(false);
    showToast("Ringkasan & keputusan rapat berhasil disimpan.");
  };

  const handleResummarize = () => {
    resummarizeMeeting(meeting.id, selectedTemplate);
    showToast(
      `Notulen disusun ulang menggunakan template "${selectedTemplate}".`,
    );
  };

  const handleBulkRename = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!renameTo.trim()) return;
    bulkRenameSpeaker(meeting.id, renameFrom, renameTo);
    showToast(`${renameFrom} diubah menjadi "${renameTo.trim()}".`);
    setRenameTo("");
  };

  const handleSaveShare = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    updateShareConfig(meeting.id, shareDraft);
    const shareUrl = `${window.location.origin}/share/${meeting.id}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedLink(true);
    setIsShareOpen(false);
    showToast("Pengaturan Share Link disimpan & tautan disalin ke clipboard.");
    window.setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleSendIntegrations = () => {
    sendMeetingToIntegrations(meeting.id);
    showToast(
      "Notulen & Action Items berhasil dikirim via n8n WF-2 ke integrasi aktif.",
    );
  };

  const handleAddMeetingTodo = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newTodoTitle.trim().length < 2) return;
    createTodo({
      title: newTodoTitle,
      description: `Ditambahkan dari detail rapat "${meeting.title}".`,
      meetingId: meeting.id,
      assigneeId: newTodoAssignee || teamMembers[0]?.id || "",
      dueDate: "2026-12-16",
      priority: newTodoPriority,
      status: "To Do",
      categoryTag: meeting.tag,
    });
    setNewTodoTitle("");
    showToast("Action Item baru ditambahkan ke rapat.");
  };

  const answerMeetingQuestion = (question: string) => {
    const cleanQ = question.trim();
    if (!cleanQ) return;
    const lowerQ = cleanQ.toLowerCase();

    const matchedSeg = meeting.transcript.find((seg) =>
      lowerQ
        .split(/\s+/)
        .some((word) => word.length > 3 && seg.text.toLowerCase().includes(word)),
    );

    let replyText = "";
    let citeSec: number | undefined = matchedSeg?.startSec;

    if (lowerQ.includes("keputusan") || lowerQ.includes("hasil")) {
      replyText =
        meeting.decisions.length > 0
          ? `Keputusan utama rapat ini: ${meeting.decisions.join(" • ")}`
          : "Belum ada keputusan eksplisit tercatat pada rapat ini.";
    } else if (lowerQ.includes("blocker") || lowerQ.includes("kendala") || lowerQ.includes("risiko")) {
      replyText =
        meeting.blockers.length > 0
          ? `Kendala yang teridentifikasi: ${meeting.blockers.join(" • ")}`
          : "Tidak ada blocker kritis yang tercatat.";
      citeSec = meeting.transcript[meeting.transcript.length - 1]?.startSec;
    } else if (lowerQ.includes("pic") || lowerQ.includes("tugas") || lowerQ.includes("todo") || lowerQ.includes("action")) {
      replyText =
        meetingTodos.length > 0
          ? `Terdapat ${meetingTodos.length} Action Items: ${meetingTodos
              .map((t) => `${t.title} (${t.assigneeName})`)
              .join("; ")}.`
          : "Belum ada Action Items yang diekstrak dari rapat ini.";
      citeSec = meetingTodos[0]?.timestampSec;
    } else if (matchedSeg) {
      replyText = `Menurut ${matchedSeg.speakerName}: "${matchedSeg.text}"`;
    } else {
      replyText = `Ringkasan konteks: ${meeting.summaryMd}`;
      citeSec = meeting.transcript[0]?.startSec;
    }

    setAiMessages((prev) => {
      const userMsg: AiChatMessage = {
        id: `u-${prev.length + 1}`,
        role: "user",
        text: cleanQ,
      };
      const botMsg: AiChatMessage = {
        id: `a-${prev.length + 2}`,
        role: "assistant",
        text: replyText,
        citeSec,
      };
      return [...prev, userMsg, botMsg];
    });
    setAiInput("");
  };

  const handlePostComment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addMeetingComment(
      meeting.id,
      commentText,
      attachTimestamp ? playbackSec : undefined,
    );
    setCommentText("");
    showToast("Komentar diskusi tim berhasil dikirim.");
  };

  const progressRatio = playbackSec / Math.max(1, meeting.durationSec);

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard/meetings"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-orange-50 hover:text-[#F26522]"
          >
            <ArrowLeft size={16} />
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold text-gray-900">
              {meeting.title}
            </h1>
            <p className="text-xs text-gray-500">
              {meeting.folder} · {meeting.dateLabel} · {meeting.durationMinutes}{" "}
              mnt · Template{" "}
              <span className="font-semibold text-[#F26522]">
                {meeting.templateName}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              exportMeetingToMarkdown(meeting, meetingTodos);
              showToast("File Markdown (.md) berhasil diunduh.");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            <Download size={14} /> .MD
          </button>

          <button
            type="button"
            onClick={() => {
              exportMeetingToDocx(meeting, meetingTodos);
              showToast("Dokumen Word (.docx) berhasil diunduh.");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            <Download size={14} /> .DOCX
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            PDF
          </button>

          <button
            type="button"
            onClick={() => {
              setShareDraft(currentShareConfig);
              setIsShareOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            {copiedLink ? <Copy size={14} /> : <Share2 size={14} />}
            Share Link
          </button>

          <button
            type="button"
            onClick={handleSendIntegrations}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F26522] to-[#FF7F3F] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-105 cursor-pointer"
          >
            <Send size={14} /> Send to Integrations
          </button>
        </div>
      </div>

      {feedbackToast ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} /> {feedbackToast}
        </div>
      ) : null}

      {/* Waveform Audio Player */}
      <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPlaybackSec((p) => Math.max(0, p - 15))}
              title="Mundur 15 detik"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-label={isPlaying ? "Jeda audio" : "Putar audio"}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#F26522] to-[#FF7F3F] text-white shadow-sm hover:brightness-105 cursor-pointer"
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button
              type="button"
              onClick={() =>
                setPlaybackSec((p) => Math.min(meeting.durationSec, p + 15))
              }
              title="Maju 15 detik"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer"
            >
              <RotateCw size={14} />
            </button>
          </div>

          <div className="flex-1 min-w-[220px]">
            <div className="flex items-center justify-between text-[11px] font-semibold text-gray-600 mb-2">
              <span>Pemutar Rekaman Rapat (Presigned R2 Stream)</span>
              <span className="font-mono text-gray-900">
                {formatDurationMmSs(playbackSec)} /{" "}
                {formatDurationMmSs(meeting.durationSec)}
              </span>
            </div>

            <div className="flex h-9 items-end gap-1">
              {WAVEFORM_BARS.map((heightPct, idx) => {
                const barRatio = (idx + 1) / WAVEFORM_BARS.length;
                const active = barRatio <= progressRatio;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setPlaybackSec(Math.round(barRatio * meeting.durationSec))
                    }
                    aria-label={`Lompat ke ${Math.round(barRatio * 100)}%`}
                    className={`flex-1 rounded-full transition-colors cursor-pointer ${
                      active
                        ? "bg-[#F26522]"
                        : "bg-orange-100 hover:bg-orange-200"
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setSpeed((prev) =>
                prev === "1x" ? "1.25x" : prev === "1.25x" ? "1.5x" : "1x",
              )
            }
            className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-orange-50 cursor-pointer"
          >
            {speed}
          </button>
        </div>
      </section>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7 cols */}
        <div className="lg:col-span-7 space-y-5">
          <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#F26522]" />
                <h2 className="text-sm font-bold text-gray-900">
                  Editor Ringkasan Eksekutif &amp; Keputusan
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  aria-label="Pilih template untuk susun ulang"
                  className="h-8 rounded-lg border border-gray-200 bg-gray-50 px-2 text-[11px] font-semibold text-gray-700"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleResummarize}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-700 hover:border-orange-300 hover:text-[#F26522] cursor-pointer"
                >
                  <RefreshCw size={11} /> Re-Summarize
                </button>

                {editingSummary ? (
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingSummary(false)}
                      className="rounded-lg border border-gray-200 px-3 py-1 text-xs font-semibold text-gray-600 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveSummary}
                      className="rounded-lg bg-[#F26522] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                    >
                      Simpan
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSummaryDraft(meeting.summaryMd);
                      setDecisionsDraft(meeting.decisions.join("\n"));
                      setEditingSummary(true);
                    }}
                    className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-[#F26522] cursor-pointer"
                  >
                    Edit Notulen
                  </button>
                )}
              </div>
            </div>

            {editingSummary ? (
              <div className="mt-3 space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                    Ringkasan Eksekutif
                  </label>
                  <textarea
                    rows={4}
                    value={summaryDraft}
                    onChange={(e) => setSummaryDraft(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 p-3 text-xs text-gray-800 focus:border-[#F26522] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                    Keputusan Rapat (satu per baris)
                  </label>
                  <textarea
                    rows={3}
                    value={decisionsDraft}
                    onChange={(e) => setDecisionsDraft(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 p-3 text-xs text-gray-800 focus:border-[#F26522] focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-4">
                <p className="rounded-xl bg-gray-50/70 p-3.5 text-xs leading-relaxed text-gray-700">
                  {meeting.summaryMd}
                </p>
                <div>
                  <h3 className="text-xs font-bold text-gray-900 mb-2">
                    Keputusan Rapat ({meeting.decisions.length})
                  </h3>
                  <ul className="space-y-1.5">
                    {meeting.decisions.map((decision, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50/40 px-3 py-2 text-xs text-gray-700"
                      >
                        <CheckCircle2
                          size={14}
                          className="mt-0.5 shrink-0 text-emerald-600"
                        />
                        <span>{decision}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-gray-900">
              Action Items Rapat Ini ({meetingTodos.length})
            </h2>

            <div className="mt-3 space-y-2">
              {meetingTodos.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50/70 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() =>
                        updateTodoStatus(
                          item.id,
                          item.status === "Done" ? "To Do" : "Done",
                        )
                      }
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border cursor-pointer ${
                        item.status === "Done"
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : "border-orange-400 text-[#F26522]"
                      }`}
                    >
                      <Check size={11} />
                    </button>
                    <div className="min-w-0">
                      <p
                        className={`truncate text-xs font-semibold ${
                          item.status === "Done"
                            ? "line-through text-gray-400"
                            : "text-gray-900"
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        PIC: {item.assigneeName} ·{" "}
                        <button
                          type="button"
                          onClick={() => setPlaybackSec(item.timestampSec)}
                          className="font-mono text-[#F26522] hover:underline cursor-pointer"
                        >
                          @{formatDurationMmSs(item.timestampSec)}
                        </button>
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#F26522]">
                    {item.dueShortLabel}
                  </span>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddMeetingTodo}
              className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-3"
            >
              <input
                type="text"
                value={newTodoTitle}
                onChange={(e) => setNewTodoTitle(e.target.value)}
                placeholder="Tambah Action Item manual dari rapat ini..."
                className="h-9 flex-1 min-w-[180px] rounded-xl border border-gray-200 px-3 text-xs focus:border-[#F26522] focus:outline-none"
              />
              <select
                value={newTodoAssignee}
                onChange={(e) => setNewTodoAssignee(e.target.value)}
                className="h-9 rounded-xl border border-gray-200 bg-white px-2 text-xs"
              >
                {teamMembers.map((tm) => (
                  <option key={tm.id} value={tm.id}>
                    {tm.name}
                  </option>
                ))}
              </select>
              <select
                value={newTodoPriority}
                onChange={(e) =>
                  setNewTodoPriority(e.target.value as TodoPriority)
                }
                className="h-9 rounded-xl border border-gray-200 bg-white px-2 text-xs"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-[#F26522] px-3 py-2 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
              >
                <Plus size={13} /> Tambah
              </button>
            </form>
          </section>
        </div>

        {/* Right 5 cols: Tabs (Transkrip | Tanya AI | Diskusi Tim) */}
        <section className="lg:col-span-5 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs flex flex-col">
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-gray-100/80 p-1 mb-4">
            <button
              type="button"
              onClick={() => setRightTab("transcript")}
              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold cursor-pointer ${
                rightTab === "transcript"
                  ? "bg-white text-[#F26522] shadow-2xs"
                  : "text-gray-600"
              }`}
            >
              <Users size={12} /> Transkrip
            </button>
            <button
              type="button"
              onClick={() => setRightTab("ai")}
              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold cursor-pointer ${
                rightTab === "ai"
                  ? "bg-white text-[#F26522] shadow-2xs"
                  : "text-gray-600"
              }`}
            >
              <Bot size={12} /> Tanya AI
            </button>
            <button
              type="button"
              onClick={() => setRightTab("comments")}
              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold cursor-pointer ${
                rightTab === "comments"
                  ? "bg-white text-[#F26522] shadow-2xs"
                  : "text-gray-600"
              }`}
            >
              <MessageSquare size={12} /> Diskusi ({meetingComments.length})
            </button>
          </div>

          {rightTab === "transcript" ? (
            <div className="flex flex-col flex-1">
              {speakerTalkShare.length > 0 ? (
                <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3 space-y-2">
                  <p className="text-[10px] font-bold uppercase text-gray-500">
                    Porsi Bicara Pembicara
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {speakerTalkShare.map((sp) => (
                      <div key={sp.name} className="text-[11px]">
                        <div className="flex justify-between font-semibold text-gray-700 mb-0.5">
                          <span className="truncate">{sp.name}</span>
                          <span className="text-[#F26522]">{sp.pct}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-gray-200">
                          <div
                            className="h-full rounded-full bg-[#F26522]"
                            style={{ width: `${sp.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {uniqueSpeakers.length > 0 ? (
                <form
                  onSubmit={handleBulkRename}
                  className="mt-3 rounded-xl border border-orange-100 bg-[#FFF8F3] p-3 space-y-2"
                >
                  <p className="text-[11px] font-bold text-gray-800">
                    Ubah Nama Pembicara Sekaligus (Bulk Rename)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={renameFrom}
                      onChange={(e) => setRenameFrom(e.target.value)}
                      className="h-8 rounded-lg border border-gray-200 bg-white px-2 text-xs"
                    >
                      {uniqueSpeakers.map((sp) => (
                        <option key={sp} value={sp}>
                          {sp}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={renameTo}
                      onChange={(e) => setRenameTo(e.target.value)}
                      placeholder="Nama asli (mis. Andi)"
                      className="h-8 flex-1 min-w-[120px] rounded-lg border border-gray-200 bg-white px-2.5 text-xs focus:border-[#F26522] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[#F26522] px-3 py-1 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
                    >
                      Terapkan
                    </button>
                  </div>
                </form>
              ) : null}

              <div className="relative mt-3">
                <Search
                  size={13}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={transcriptQuery}
                  onChange={(e) => setTranscriptQuery(e.target.value)}
                  placeholder="Cari kata kunci di transkrip..."
                  className="h-8 w-full rounded-xl border border-gray-200 bg-gray-50 pl-8 pr-3 text-xs focus:border-[#F26522] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="mt-3 space-y-2.5 flex-1 overflow-y-auto max-h-[430px] pr-1">
                {filteredTranscript.map((seg) => {
                  const isCurrent =
                    playbackSec >= seg.startSec && playbackSec <= seg.endSec;
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => setPlaybackSec(seg.startSec)}
                      className={`w-full text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                        isCurrent
                          ? "border-[#F26522] bg-orange-50/70"
                          : "border-gray-100 bg-gray-50/50 hover:border-orange-200"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-gray-900">
                          {seg.speakerName}{" "}
                          <span className="font-normal text-[10px] text-gray-400">
                            ({seg.speakerLabel})
                          </span>
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-[#F26522]">
                          {formatDurationMmSs(seg.startSec)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-gray-700">
                        {seg.text}
                      </p>
                    </button>
                  );
                })}
                {filteredTranscript.length === 0 ? (
                  <p className="py-10 text-center text-xs text-gray-400">
                    Transkrip sedang disusun oleh pipeline STT n8n.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {rightTab === "ai" ? (
            <div className="flex flex-col flex-1 justify-between min-h-[460px]">
              <div className="space-y-3 overflow-y-auto max-h-[360px] pr-1">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "Apa keputusan rapat ini?",
                    "Ada blocker atau kendala?",
                    "Siapa PIC tugas?",
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => answerMeetingQuestion(prompt)}
                      className="rounded-full border border-orange-200 bg-orange-50/70 px-2.5 py-1 text-[11px] font-semibold text-[#F26522] hover:bg-orange-100 cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                {aiMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-2xl p-3 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "ml-6 bg-[#F26522] text-white"
                        : "mr-4 border border-gray-200/80 bg-gray-50 text-gray-800"
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.citeSec !== undefined ? (
                      <button
                        type="button"
                        onClick={() => setPlaybackSec(msg.citeSec ?? 0)}
                        className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-[#F26522] border border-orange-200 cursor-pointer"
                      >
                        Lompat ke @{formatDurationMmSs(msg.citeSec)}
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  answerMeetingQuestion(aiInput);
                }}
                className="mt-3 flex gap-2 border-t border-gray-100 pt-3"
              >
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="Tanya AI seputar isi rapat..."
                  className="h-9 flex-1 rounded-xl border border-gray-200 px-3 text-xs focus:border-[#F26522] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#F26522] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
                >
                  Tanya
                </button>
              </form>
            </div>
          ) : null}

          {rightTab === "comments" ? (
            <div className="flex flex-col flex-1 justify-between min-h-[460px]">
              <div className="space-y-3 overflow-y-auto max-h-[360px] pr-1">
                {meetingComments.map((cmt) => (
                  <div
                    key={cmt.id}
                    className="rounded-xl border border-gray-100 bg-gray-50/70 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold text-white ${cmt.authorBg}`}
                        >
                          {cmt.authorInitials}
                        </span>
                        <span className="font-bold text-gray-900">
                          {cmt.authorName}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400">
                        {cmt.createdAtLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 text-gray-700 leading-relaxed">
                      {cmt.text}
                    </p>
                    {cmt.timestampSec !== undefined ? (
                      <button
                        type="button"
                        onClick={() => setPlaybackSec(cmt.timestampSec ?? 0)}
                        className="mt-1.5 font-mono text-[10px] font-bold text-[#F26522] hover:underline cursor-pointer"
                      >
                        @{formatDurationMmSs(cmt.timestampSec)}
                      </button>
                    ) : null}
                  </div>
                ))}
                {meetingComments.length === 0 ? (
                  <p className="py-10 text-center text-xs text-gray-400">
                    Belum ada komentar tim pada rapat ini.
                  </p>
                ) : null}
              </div>

              <form
                onSubmit={handlePostComment}
                className="mt-3 space-y-2 border-t border-gray-100 pt-3"
              >
                <textarea
                  rows={2}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Tulis komentar atau @mention rekan tim..."
                  className="w-full rounded-xl border border-gray-200 p-2.5 text-xs focus:border-[#F26522] focus:outline-none"
                />
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-[11px] text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={attachTimestamp}
                      onChange={(e) => setAttachTimestamp(e.target.checked)}
                      className="accent-[#F26522]"
                    />
                    Sematkan @{formatDurationMmSs(playbackSec)}
                  </label>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#F26522] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
                  >
                    Kirim Komentar
                  </button>
                </div>
              </form>
            </div>
          ) : null}
        </section>
      </div>

      {/* Modal Kontrol Public Share Link */}
      <AdminModal
        isOpen={isShareOpen}
        title="Bagikan Notulen Rapat (Read-Only)"
        description="Atur privasi tautan publik sebelum dibagikan ke klien atau tim eksternal."
        onClose={() => setIsShareOpen(false)}
      >
        <form onSubmit={handleSaveShare} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Masa Berlaku Tautan
            </label>
            <select
              value={shareDraft.expiryLabel}
              onChange={(e) =>
                setShareDraft((prev) => ({
                  ...prev,
                  expiryLabel: e.target.value as ShareLinkConfig["expiryLabel"],
                }))
              }
              className="h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs"
            >
              <option value="7 Hari">7 Hari</option>
              <option value="30 Hari">30 Hari</option>
              <option value="Tanpa Batas">Tanpa Batas</option>
            </select>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-3.5 py-2.5">
            <div>
              <p className="text-xs font-semibold text-gray-900">
                Tampilkan Transkrip Lengkap
              </p>
              <p className="text-[11px] text-gray-500">
                Matikan jika hanya ingin membagikan Ringkasan &amp; Action Items.
              </p>
            </div>
            <ToggleSwitch
              checked={shareDraft.showTranscript}
              label="Tampilkan transkrip lengkap"
              onToggle={() =>
                setShareDraft((prev) => ({
                  ...prev,
                  showTranscript: !prev.showTranscript,
                }))
              }
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Proteksi PIN Opsional (kosongkan jika publik)
            </label>
            <input
              type="text"
              maxLength={8}
              value={shareDraft.pinCode}
              onChange={(e) =>
                setShareDraft((prev) => ({ ...prev, pinCode: e.target.value }))
              }
              placeholder="Contoh: 2026"
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs font-mono"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
            <Link
              href={`/share/${meeting.id}`}
              target="_blank"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F26522] hover:underline"
            >
              Pratinjau Halaman Share <ExternalLink size={12} />
            </Link>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsShareOpen(false)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#F26522] px-4 py-2 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
              >
                Simpan &amp; Salin Link
              </button>
            </div>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
