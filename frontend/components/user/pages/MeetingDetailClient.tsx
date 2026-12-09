"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Pause,
  Play,
  Plus,
  Send,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import { formatDurationMmSs } from "@/lib/meeting-upload";
import type { TodoPriority } from "@/types/user";

interface MeetingDetailClientProps {
  readonly meetingId: string;
}

export function MeetingDetailClient({ meetingId }: MeetingDetailClientProps) {
  const {
    meetings,
    todos,
    teamMembers,
    updateMeetingSummary,
    bulkRenameSpeaker,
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

  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSec, setPlaybackSec] = useState(14);
  const [speed, setSpeed] = useState<"1x" | "1.25x" | "1.5x">("1x");
  const [editingSummary, setEditingSummary] = useState(false);
  const [summaryDraft, setSummaryDraft] = useState(meeting?.summaryMd ?? "");
  const [decisionsDraft, setDecisionsDraft] = useState(
    (meeting?.decisions ?? []).join("\n"),
  );
  const [renameFrom, setRenameFrom] = useState("Speaker 1");
  const [renameTo, setRenameTo] = useState("");
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [newTodoAssignee, setNewTodoAssignee] = useState(
    teamMembers[0]?.id ?? "tm-01",
  );
  const [newTodoPriority, setNewTodoPriority] =
    useState<TodoPriority>("Medium");
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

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

  const handleSaveSummary = () => {
    const parsedDecisions = decisionsDraft
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    updateMeetingSummary(meeting.id, summaryDraft, parsedDecisions);
    setEditingSummary(false);
    showToast("Ringkasan & keputusan rapat berhasil disimpan.");
  };

  const handleBulkRename = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!renameTo.trim()) return;
    bulkRenameSpeaker(meeting.id, renameFrom, renameTo);
    showToast(`${renameFrom} diubah menjadi "${renameTo.trim()}".`);
    setRenameTo("");
  };

  const handleExportMarkdown = () => {
    const lines = [
      `# ${meeting.title}`,
      `Tanggal: ${meeting.dateLabel} | Durasi: ${meeting.durationMinutes} mnt | Template: ${meeting.templateName}`,
      "",
      "## Ringkasan Eksekutif",
      meeting.summaryMd,
      "",
      "## Keputusan Rapat",
      ...meeting.decisions.map((d) => `- ${d}`),
      "",
      "## Action Items",
      ...meetingTodos.map(
        (t) =>
          `- [${t.status === "Done" ? "x" : " "}] ${t.title} (PIC: ${t.assigneeName}, Tenggat: ${t.dueShortLabel})`,
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${meeting.id}-notulen.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("File Markdown (.md) berhasil diunduh.");
  };

  const handleCopyShareLink = () => {
    const url = `${window.location.origin}/share/${meeting.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    showToast("Tautan publik read-only disalin ke clipboard.");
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
      assigneeId: newTodoAssignee,
      dueDate: "2026-12-16",
      priority: newTodoPriority,
      status: "To Do",
      categoryTag: meeting.tag,
    });
    setNewTodoTitle("");
    showToast("Action Item baru ditambahkan ke rapat.");
  };

  const progressPct = Math.min(
    100,
    Math.round((playbackSec / Math.max(1, meeting.durationSec)) * 100),
  );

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
              {meeting.dateLabel} · {meeting.durationMinutes} mnt · Template{" "}
              <span className="font-semibold text-[#F26522]">
                {meeting.templateName}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            <Download size={14} /> Ekspor Markdown
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Cetak PDF
          </button>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            {copiedLink ? <Copy size={14} /> : <Share2 size={14} />}
            {copiedLink ? "Tersalin!" : "Public Share Link"}
          </button>

          <button
            type="button"
            onClick={handleSendIntegrations}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F26522] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#DD5718] cursor-pointer"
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

      {/* Audio Player dengan Timestamp Scrubber sesuai PRD */}
      <section className="rounded-2xl border border-orange-100 bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? "Jeda audio" : "Putar audio"}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F26522] text-white shadow-sm hover:bg-[#DD5718] cursor-pointer"
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>

          <div className="flex-1 min-w-[200px]">
            <div className="flex items-center justify-between text-[11px] font-semibold text-gray-600 mb-1.5">
              <span>Pemutar Rekaman Rapat (Presigned R2 Stream)</span>
              <span className="font-mono">
                {formatDurationMmSs(playbackSec)} /{" "}
                {formatDurationMmSs(meeting.durationSec)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(1, meeting.durationSec)}
              value={playbackSec}
              onChange={(e) => setPlaybackSec(Number(e.target.value))}
              className="w-full accent-[#F26522] cursor-pointer"
            />
            <div className="mt-0.5 flex justify-between text-[10px] text-gray-400">
              <span>Progres: {progressPct}%</span>
              <span>Klik segmen transkrip untuk lompat timestamp</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setSpeed((prev) =>
                prev === "1x" ? "1.25x" : prev === "1.25x" ? "1.5x" : "1x",
              )
            }
            className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-orange-50 cursor-pointer"
          >
            Kecepatan {speed}
          </button>
        </div>
      </section>

      {/* Main Split: Ringkasan + Keputusan & Transkrip Diarization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7 cols: Ringkasan Eksekutif, Keputusan & Action Items rapat ini */}
        <div className="lg:col-span-7 space-y-5">
          <section className="rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#F26522]" />
                <h2 className="text-sm font-bold text-gray-900">
                  Editor Ringkasan Eksekutif &amp; Keputusan
                </h2>
              </div>
              {editingSummary ? (
                <div className="flex gap-2">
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
                <p className="text-xs leading-relaxed text-gray-700">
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
                        className="flex items-start gap-2 rounded-xl bg-gray-50 px-3 py-2 text-xs text-gray-700"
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

          {/* Daftar Action Items khusus rapat ini */}
          <section className="rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs">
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

        {/* Right 5 cols: Transkrip dengan Speaker Labels & Bulk Rename */}
        <section className="lg:col-span-5 rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-gray-900">
              Transkrip &amp; Speaker Labels
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-500">
              <Users size={13} /> {meeting.participants.length} Pembicara
            </span>
          </div>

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

          <div className="mt-4 space-y-3 flex-1 overflow-y-auto max-h-[540px] pr-1">
            {meeting.transcript.map((seg) => {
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

            {meeting.transcript.length === 0 ? (
              <p className="py-10 text-center text-xs text-gray-400">
                Transkrip sedang disusun oleh pipeline STT n8n.
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
