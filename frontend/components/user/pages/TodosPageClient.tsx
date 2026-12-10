"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCircle2,
  Download,
  GripVertical,
  KanbanSquare,
  Link2,
  ListChecks,
  Plus,
  Send,
  UserCheck,
} from "lucide-react";
import { AdminModal } from "@/components/superadmin/AdminModal";
import { UserPageHeader } from "@/components/user/shared/UserPageHeader";
import { UserStatCard } from "@/components/user/shared/UserStatCard";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import { exportRowsToCsv } from "@/lib/csv-export";
import { formatDurationMmSs } from "@/lib/meeting-upload";
import type { TodoPriority, TodoStatus } from "@/types/user";

type TodoFilterTab = "ALL" | "MINE" | "OVERDUE" | "COMPLETED";

const COLUMNS: readonly {
  readonly status: TodoStatus;
  readonly bgClass: string;
  readonly dotClass: string;
}[] = [
  { status: "To Do", bgClass: "bg-[#F4F5FB] border-[#E5E7F5]", dotClass: "bg-indigo-500" },
  { status: "In Progress", bgClass: "bg-[#FFF6F0] border-[#FFE4D1]", dotClass: "bg-[#F26522]" },
  { status: "Review", bgClass: "bg-[#FFFBEB] border-[#FEF0C7]", dotClass: "bg-amber-500" },
  { status: "Done", bgClass: "bg-[#ECFDF5] border-[#D1FAE5]", dotClass: "bg-emerald-500" },
];

export function TodosPageClient() {
  const {
    todos,
    meetings,
    teamMembers,
    globalSearch,
    updateTodoStatus,
    bulkMarkTodosDone,
    bulkAssignTodos,
    bulkSyncTodos,
    createTodo,
  } = useUserWorkspace();

  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [filterTab, setFilterTab] = useState<TodoFilterTab>("ALL");
  const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);
  const [draggedTodoId, setDraggedTodoId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<TodoStatus | null>(null);
  const [bulkAssigneeId, setBulkAssigneeId] = useState(
    teamMembers[0]?.id ?? "tm-01",
  );
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newMeetingId, setNewMeetingId] = useState(
    meetings[0]?.id ?? "mtg-01",
  );
  const [newAssigneeId, setNewAssigneeId] = useState(
    teamMembers[0]?.id ?? "tm-01",
  );
  const [newDue, setNewDue] = useState("2026-12-16");
  const [newPriority, setNewPriority] = useState<TodoPriority>("High");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const filteredTodos = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return todos.filter((item) => {
      if (filterTab === "MINE" && !item.isMine) return false;
      if (filterTab === "OVERDUE" && (!item.isOverdue || item.status === "Done")) {
        return false;
      }
      if (filterTab === "COMPLETED" && item.status !== "Done") return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.assigneeName.toLowerCase().includes(q) ||
        item.meetingTitle.toLowerCase().includes(q)
      );
    });
  }, [todos, filterTab, globalSearch]);

  const kpis = useMemo(() => {
    const mine = todos.filter((t) => t.isMine && t.status !== "Done").length;
    const overdue = todos.filter((t) => t.isOverdue && t.status !== "Done").length;
    const synced = todos.filter((t) => t.syncStatus === "Synced").length;
    const done = todos.filter((t) => t.status === "Done").length;
    return { mine, overdue, synced, done };
  }, [todos]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      "minutly-action-items.csv",
      ["ID", "Judul", "Rapat", "PIC", "Tenggat", "Prioritas", "Status", "Sync"],
      filteredTodos.map((t) => [
        t.id,
        t.title,
        t.meetingTitle,
        t.assigneeName,
        t.dueDate,
        t.priority,
        t.status,
        t.syncTarget ? `${t.syncStatus} (${t.syncTarget})` : t.syncStatus,
      ]),
    );
    showToast("Daftar Action Items berhasil diekspor ke CSV.");
  };

  const handleAddSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newTitle.trim().length < 2) return;
    createTodo({
      title: newTitle,
      description: newDesc || "Tugas tambahan manual.",
      meetingId: newMeetingId,
      assigneeId: newAssigneeId,
      dueDate: newDue,
      priority: newPriority,
      status: "To Do",
      categoryTag: "Produk",
    });
    setIsAddOpen(false);
    setNewTitle("");
    setNewDesc("");
    showToast("Action Item baru berhasil dibuat.");
  };

  return (
    <div className="space-y-5">
      <UserPageHeader
        breadcrumb="To-Do / Action Items"
        title="To-Do & Action Items Rapat"
        description="Ekstraksi otomatis AI (WF-1) lengkap dengan tautan timestamp audio, PIC, geser kartu Kanban, dan dorong ke Notion/Linear/Trello."
        actions={
          <>
            <div className="flex rounded-xl border border-gray-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode("kanban")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  viewMode === "kanban"
                    ? "bg-[#FFF3EC] text-[#F26522]"
                    : "text-gray-600"
                }`}
              >
                <KanbanSquare size={14} /> Kanban
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  viewMode === "list"
                    ? "bg-[#FFF3EC] text-[#F26522]"
                    : "text-gray-600"
                }`}
              >
                <ListChecks size={14} /> List
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              <Download size={14} /> CSV
            </button>

            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F26522] to-[#FF7F3F] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-105 cursor-pointer"
            >
              <Plus size={14} /> Tambah To-Do
            </button>
          </>
        }
      />

      {/* Row 1: 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <UserStatCard
          label="Total Action Items"
          value={todos.length}
          subtitle={`${kpis.done} selesai dikerjakan`}
          iconGradientClass="bg-gradient-to-br from-[#F26522] to-[#FF8A4C] shadow-orange-500/20"
          icon={<ListChecks size={20} />}
        />
        <UserStatCard
          label="Tugas Saya Aktif"
          value={kpis.mine}
          subtitle="Ditugaskan ke akun Anda"
          iconGradientClass="bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/20"
          icon={<UserCheck size={20} />}
        />
        <UserStatCard
          label="Lewat Tenggat (Overdue)"
          value={kpis.overdue}
          subtitle="Dipantau pengingat WF-3"
          trendLabel={kpis.overdue > 0 ? "Prioritas" : "Aman"}
          trendTone={kpis.overdue > 0 ? "negative" : "positive"}
          iconGradientClass="bg-gradient-to-br from-rose-500 to-pink-600 shadow-rose-500/20"
          icon={<AlertTriangle size={20} />}
        />
        <UserStatCard
          label="Tersinkron ke Eksternal"
          value={kpis.synced}
          subtitle="Notion, Linear, Trello, Slack"
          trendLabel="WF-2 Aktif"
          trendTone="positive"
          iconGradientClass="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20"
          icon={<Link2 size={20} />}
        />
      </div>

      {/* Info Automated Reminder n8n WF-3 */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/70 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900">
        <span className="inline-flex items-center gap-2 font-medium">
          <Bell size={14} className="text-[#F26522]" />
          Pengingat Otomatis (<strong>n8n Cron WF-3</strong>): berjalan setiap
          hari pukul <strong>08:00 WIB</strong> untuk mengirim notifikasi H-1 &amp;
          hari-H ke Email, Slack, dan WhatsApp PIC.
        </span>
      </div>

      {toastMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} /> {toastMsg}
        </div>
      ) : null}

      {/* Filter Tabs + Bulk Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200/80 bg-white p-3.5 shadow-2xs">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "ALL", label: "Semua" },
              { id: "MINE", label: "Tugas Saya" },
              { id: "OVERDUE", label: "Overdue" },
              { id: "COMPLETED", label: "Selesai" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                filterTab === tab.id
                  ? "bg-[#F26522] text-white"
                  : "bg-gray-100/80 text-gray-600 hover:bg-orange-50 hover:text-[#F26522]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {selectedIds.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#F26522]">
              {selectedIds.length} dipilih:
            </span>
            <button
              type="button"
              onClick={() => {
                bulkMarkTodosDone(selectedIds);
                setSelectedIds([]);
                showToast("Tugas terpilih ditandai selesai.");
              }}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
            >
              Tandai Selesai
            </button>
            <select
              value={bulkAssigneeId}
              onChange={(e) => {
                setBulkAssigneeId(e.target.value);
                bulkAssignTodos(selectedIds, e.target.value);
                showToast("PIC tugas terpilih diperbarui.");
              }}
              aria-label="Ubah PIC massal"
              className="h-7 rounded-lg border border-gray-200 bg-white px-2 text-[11px] font-semibold"
            >
              {teamMembers.map((tm) => (
                <option key={tm.id} value={tm.id}>
                  Ubah PIC: {tm.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                bulkSyncTodos(selectedIds);
                setSelectedIds([]);
                showToast("Tugas dikirim ke integrasi melalui WF-2.");
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#F26522] px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
            >
              <Send size={11} /> Push via n8n
            </button>
          </div>
        ) : null}
      </div>

      {viewMode === "kanban" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {COLUMNS.map((col) => {
            const colTodos = filteredTodos.filter(
              (t) => t.status === col.status,
            );
            const isDropTarget = dragOverStatus === col.status;
            return (
              <div
                key={col.status}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverStatus !== col.status) {
                    setDragOverStatus(col.status);
                  }
                }}
                onDragLeave={() => {
                  if (dragOverStatus === col.status) {
                    setDragOverStatus(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedId =
                    e.dataTransfer.getData("text/plain") || draggedTodoId;
                  if (droppedId) {
                    updateTodoStatus(droppedId, col.status);
                  }
                  setDraggedTodoId(null);
                  setDragOverStatus(null);
                }}
                className={`rounded-2xl border p-3.5 transition-all ${col.bgClass} ${
                  isDropTarget ? "ring-2 ring-[#F26522] ring-offset-1" : ""
                }`}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${col.dotClass}`} />
                    <h2 className="text-xs font-bold text-gray-900">
                      {col.status}
                    </h2>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-gray-600">
                      {colTodos.length}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5 min-h-[110px]">
                  {colTodos.map((item) => (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedTodoId(item.id);
                        e.dataTransfer.setData("text/plain", item.id);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      onDragEnd={() => {
                        setDraggedTodoId(null);
                        setDragOverStatus(null);
                      }}
                      className={`rounded-xl border border-white bg-white p-3.5 shadow-2xs transition-all cursor-grab active:cursor-grabbing hover:shadow-sm ${
                        draggedTodoId === item.id ? "opacity-50 scale-[0.98]" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <label className="flex items-start gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(item.id)}
                            onChange={() => toggleSelect(item.id)}
                            className="mt-0.5 accent-[#F26522]"
                          />
                          <span className="text-xs font-semibold text-gray-900 leading-snug">
                            {item.title}
                          </span>
                        </label>
                        <GripVertical
                          size={14}
                          className="shrink-0 text-gray-300"
                        />
                      </div>

                      <p className="mt-1.5 text-[11px] text-gray-500 line-clamp-2">
                        {item.description}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            item.priority === "High"
                              ? "bg-rose-50 text-rose-700"
                              : item.priority === "Medium"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {item.priority}
                        </span>
                        <span className="rounded bg-orange-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#F26522]">
                          {item.syncTarget ?? item.syncStatus}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            title={item.assigneeName}
                            className={`flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white ${item.assigneeColor}`}
                          >
                            {item.assigneeInitials}
                          </span>
                          <Link
                            href={`/dashboard/meetings/${item.meetingId}`}
                            className="text-[10px] font-mono font-semibold text-gray-500 hover:text-[#F26522]"
                          >
                            @{formatDurationMmSs(item.timestampSec)}
                          </Link>
                        </div>

                        <select
                          value={item.status}
                          onChange={(e) =>
                            updateTodoStatus(
                              item.id,
                              e.target.value as TodoStatus,
                            )
                          }
                          aria-label={`Ubah status ${item.title}`}
                          className="rounded-md border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-[10px] font-semibold text-gray-700"
                        >
                          <option value="To Do">To Do</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Review">Review</option>
                          <option value="Done">Done</option>
                        </select>
                      </div>
                    </div>
                  ))}

                  {colTodos.length === 0 ? (
                    <div className="flex h-20 items-center justify-center rounded-xl border border-dashed border-gray-300/80 text-[11px] font-medium text-gray-400">
                      Geser kartu ke sini
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200/80 bg-white shadow-2xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80 text-[11px] font-bold text-gray-500 uppercase">
                <th className="p-3.5 w-10">Pilih</th>
                <th className="p-3.5">Tugas &amp; Sumber Rapat</th>
                <th className="p-3.5">PIC</th>
                <th className="p-3.5">Tenggat</th>
                <th className="p-3.5">Prioritas</th>
                <th className="p-3.5">Sync</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {filteredTodos.map((item) => (
                <tr key={item.id} className="hover:bg-orange-50/30">
                  <td className="p-3.5">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleSelect(item.id)}
                      className="accent-[#F26522]"
                    />
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-2">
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
                      <div>
                        <p className="font-semibold text-gray-900">
                          {item.title}
                        </p>
                        <Link
                          href={`/dashboard/meetings/${item.meetingId}`}
                          className="text-[11px] text-gray-500 hover:text-[#F26522]"
                        >
                          {item.meetingTitle} · @
                          {formatDurationMmSs(item.timestampSec)}
                        </Link>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 font-medium text-gray-700">
                    {item.assigneeName}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        item.isOverdue
                          ? "bg-rose-50 text-rose-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {item.dueShortLabel}
                    </span>
                  </td>
                  <td className="p-3.5 font-semibold">{item.priority}</td>
                  <td className="p-3.5">
                    <span className="rounded-md bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#F26522]">
                      {item.syncTarget ?? item.syncStatus}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <select
                      value={item.status}
                      onChange={(e) =>
                        updateTodoStatus(item.id, e.target.value as TodoStatus)
                      }
                      className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-semibold"
                    >
                      <option value="To Do">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Review">Review</option>
                      <option value="Done">Done</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdminModal
        isOpen={isAddOpen}
        title="Tambah Action Item Baru"
        description="Buat tugas tindak lanjut manual atau kaitkan dengan rapat yang ada."
        onClose={() => setIsAddOpen(false)}
      >
        <form onSubmit={handleAddSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Judul Tugas
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Contoh: Kirim ringkasan ke klien Bank Nusantara"
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Rapat Terkait
            </label>
            <select
              value={newMeetingId}
              onChange={(e) => setNewMeetingId(e.target.value)}
              className="h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs"
            >
              {meetings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                PIC
              </label>
              <select
                value={newAssigneeId}
                onChange={(e) => setNewAssigneeId(e.target.value)}
                className="h-9 w-full rounded-xl border border-gray-200 bg-white px-2 text-xs"
              >
                {teamMembers.map((tm) => (
                  <option key={tm.id} value={tm.id}>
                    {tm.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Prioritas
              </label>
              <select
                value={newPriority}
                onChange={(e) =>
                  setNewPriority(e.target.value as TodoPriority)
                }
                className="h-9 w-full rounded-xl border border-gray-200 bg-white px-2 text-xs"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Tenggat
              </label>
              <input
                type="date"
                value={newDue}
                onChange={(e) => setNewDue(e.target.value)}
                className="h-9 w-full rounded-xl border border-gray-200 px-2 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Deskripsi
            </label>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full rounded-xl border border-gray-200 p-2.5 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#F26522] px-4 py-2 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
            >
              Simpan
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
