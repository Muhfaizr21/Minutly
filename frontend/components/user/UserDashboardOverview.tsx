"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  MoreHorizontal,
  Plus,
  Sparkles,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AdminModal } from "@/components/superadmin/AdminModal";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import { MEETING_OVERVIEW_SERIES } from "@/lib/user-data";
import type { MeetingStatus, TodoPriority, TodoStatus } from "@/types/user";

type PeriodKey = keyof typeof MEETING_OVERVIEW_SERIES;

const KANBAN_COLUMNS: readonly {
  readonly status: TodoStatus;
  readonly label: string;
  readonly bgClass: string;
  readonly dotClass: string;
}[] = [
  {
    status: "To Do",
    label: "To Do",
    bgClass: "bg-[#F4F5FB] border-[#E5E7F5]",
    dotClass: "bg-indigo-500",
  },
  {
    status: "In Progress",
    label: "In Progress",
    bgClass: "bg-[#FFF6F0] border-[#FFE4D1]",
    dotClass: "bg-[#F26522]",
  },
  {
    status: "Review",
    label: "Review",
    bgClass: "bg-[#FFFBEB] border-[#FEF0C7]",
    dotClass: "bg-amber-500",
  },
  {
    status: "Done",
    label: "Done",
    bgClass: "bg-[#ECFDF5] border-[#D1FAE5]",
    dotClass: "bg-emerald-500",
  },
];

function getMeetingStatusBadge(status: MeetingStatus): string {
  switch (status) {
    case "Completed":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Processing":
      return "bg-orange-50 text-[#F26522] border-orange-200";
    case "Queued":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Failed":
      return "bg-rose-50 text-rose-700 border-rose-200";
  }
}

function getCategoryBadge(tag: string): string {
  switch (tag) {
    case "Produk":
    case "Product":
      return "bg-indigo-100/80 text-indigo-700";
    case "Backend":
    case "Engineering":
      return "bg-sky-100/80 text-sky-700";
    case "Client":
      return "bg-emerald-100/80 text-emerald-700";
    case "Marketing":
      return "bg-rose-100/80 text-rose-700";
    case "Automasi":
      return "bg-amber-100/80 text-amber-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

interface AreaTooltipPayloadItem {
  readonly name?: string;
  readonly value?: number;
  readonly payload?: { readonly date?: string };
}

function OverviewTooltip({
  active,
  payload,
}: {
  readonly active?: boolean;
  readonly payload?: readonly AreaTooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const total = payload.reduce((acc, item) => acc + (item.value ?? 0), 0);
  const dateLabel = payload[0]?.payload?.date ?? "";

  return (
    <div className="rounded-xl bg-[#1F2430] px-3 py-2 text-white shadow-lg">
      <p className="text-xs font-bold">{total} tugas</p>
      <p className="text-[10px] text-gray-300">{dateLabel}</p>
    </div>
  );
}

export function UserDashboardOverview() {
  const {
    meetings,
    todos,
    activities,
    teamMembers,
    quotaUsedMinutes,
    quotaLimitMinutes,
    globalSearch,
    updateTodoStatus,
    createTodo,
  } = useUserWorkspace();

  const [period, setPeriod] = useState<PeriodKey>("Bulan Ini");
  const [draggedTodoId, setDraggedTodoId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<TodoStatus | null>(null);
  const [addTaskStatus, setAddTaskStatus] = useState<TodoStatus | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskAssigneeId, setTaskAssigneeId] = useState(
    teamMembers[0]?.id ?? "tm-01",
  );
  const [taskDueDate, setTaskDueDate] = useState("2026-12-15");
  const [taskPriority, setTaskPriority] = useState<TodoPriority>("Medium");

  const filteredMeetings = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return meetings;
    return meetings.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.tag.toLowerCase().includes(q) ||
        m.status.toLowerCase().includes(q),
    );
  }, [meetings, globalSearch]);

  const filteredTodos = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return todos;
    return todos.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.assigneeName.toLowerCase().includes(q) ||
        t.categoryTag.toLowerCase().includes(q),
    );
  }, [todos, globalSearch]);

  const openTodos = filteredTodos.filter((t) => t.status !== "Done");
  const overdueTodos = openTodos.filter((t) => t.isOverdue);
  const remainingMinutes = Math.max(0, quotaLimitMinutes - quotaUsedMinutes);

  const statusDistribution = useMemo(() => {
    const total = Math.max(1, filteredTodos.length);
    const done = filteredTodos.filter((t) => t.status === "Done").length;
    const inProg = filteredTodos.filter(
      (t) => t.status === "In Progress" || t.status === "Review",
    ).length;
    const todo = filteredTodos.filter(
      (t) => t.status === "To Do" && !t.isOverdue,
    ).length;
    const overdue = filteredTodos.filter(
      (t) => t.isOverdue && t.status !== "Done",
    ).length;

    return [
      {
        name: "Selesai",
        value: done,
        percent: Math.round((done / total) * 100),
        color: "#F26522",
      },
      {
        name: "Dikerjakan",
        value: inProg,
        percent: Math.round((inProg / total) * 100),
        color: "#FB923C",
      },
      {
        name: "Menunggu",
        value: todo,
        percent: Math.round((todo / total) * 100),
        color: "#FED7AA",
      },
      {
        name: "Terlambat",
        value: overdue,
        percent: Math.round((overdue / total) * 100),
        color: "#94A3B8",
      },
    ];
  }, [filteredTodos]);

  const handleOpenAddTask = (status: TodoStatus) => {
    setAddTaskStatus(status);
    setTaskTitle("");
    setTaskDesc("");
    setTaskPriority("Medium");
  };

  const handleCreateTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!addTaskStatus || taskTitle.trim().length < 2) return;
    createTodo({
      title: taskTitle,
      description: taskDesc || "Ditambahkan langsung dari Dashboard Workspace.",
      meetingId: meetings[0]?.id ?? "mtg-01",
      assigneeId: taskAssigneeId,
      dueDate: taskDueDate,
      priority: taskPriority,
      status: addTaskStatus,
      categoryTag: "Produk",
    });
    setAddTaskStatus(null);
  };

  const cycleNextStatus = (todoId: string, current: TodoStatus) => {
    const order: TodoStatus[] = ["To Do", "In Progress", "Review", "Done"];
    const nextIdx = (order.indexOf(current) + 1) % order.length;
    updateTodoStatus(todoId, order[nextIdx]);
  };

  return (
    <div className="space-y-5">
      {/* Row 1: 4 Summary KPI Cards matching template */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="flex items-center gap-4 rounded-2xl border border-gray-200/70 bg-white p-4 shadow-2xs">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F26522] to-[#FF8A4C] text-white shadow-sm shadow-orange-500/20">
            <FileText size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500">
              Total Rapat Bulan Ini
            </p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                {meetings.length}
              </span>
              <span className="inline-flex items-center text-[11px] font-bold text-emerald-600">
                <ArrowUpRight size={13} /> 20%
              </span>
            </div>
            <p className="text-[11px] text-gray-400">vs bulan lalu</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-gray-200/70 bg-white p-4 shadow-2xs">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-sm shadow-rose-500/20">
            <Clock size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500">
              Sisa Kuota Menit
            </p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                {remainingMinutes}
              </span>
              <span className="text-xs font-semibold text-gray-500">mnt</span>
            </div>
            <p className="text-[11px] text-gray-400">
              Terpakai {quotaUsedMinutes} / {quotaLimitMinutes} menit
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-gray-200/70 bg-white p-4 shadow-2xs">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-sm shadow-amber-500/20">
            <CheckCircle2 size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500">To-Do Open</p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                {openTodos.length}
              </span>
              <span className="inline-flex items-center text-[11px] font-bold text-emerald-600">
                <ArrowDownRight size={13} /> 12%
              </span>
            </div>
            <p className="text-[11px] text-gray-400">dari rapat aktif</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-gray-200/70 bg-white p-4 shadow-2xs">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-sm shadow-purple-500/20">
            <AlertTriangle size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500">To-Do Overdue</p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                {overdueTodos.length}
              </span>
              <span className="inline-flex items-center text-[11px] font-bold text-rose-600">
                Prioritas
              </span>
            </div>
            <p className="text-[11px] text-gray-400">
              Pengingat WF-3 aktif 08:00
            </p>
          </div>
        </div>
      </div>

      {/* Row 2: Project Overview AreaChart (8 cols) + Upcoming To-Dos Checklist (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Ringkasan Rapat &amp; Action Items
              </h2>
              <div className="mt-1.5 flex items-center gap-4 text-[11px] font-medium text-gray-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#F26522]" /> Selesai
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#FB923C]" />{" "}
                  Dikerjakan
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#FED7AA]" />{" "}
                  Menunggu
                </span>
              </div>
            </div>

            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as PeriodKey)}
              aria-label="Pilih periode grafik"
              className="h-8 rounded-xl border border-gray-200 bg-gray-50/80 px-3 text-xs font-semibold text-gray-700 focus:border-[#F26522] focus:outline-none cursor-pointer"
            >
              <option value="Minggu Ini">Minggu Ini</option>
              <option value="Bulan Ini">Bulan Ini</option>
              <option value="Kuartal Ini">Kuartal Ini</option>
            </select>
          </div>

          <div className="mt-4 h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={[...MEETING_OVERVIEW_SERIES[period]]}
                margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="gradCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F26522" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#F26522" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradProgress" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FB923C" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#FB923C" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F1F5F9"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<OverviewTooltip />} />
                <Area
                  type="monotone"
                  dataKey="completed"
                  stroke="#F26522"
                  strokeWidth={2.5}
                  fill="url(#gradCompleted)"
                />
                <Area
                  type="monotone"
                  dataKey="inProgress"
                  stroke="#FB923C"
                  strokeWidth={2}
                  fill="url(#gradProgress)"
                />
                <Area
                  type="monotone"
                  dataKey="todo"
                  stroke="#FDBA74"
                  strokeWidth={1.75}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* My Upcoming To-Dos dengan Checkbox Cepat */}
        <section className="lg:col-span-4 rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900">
                To-Do Terdekat Saya
              </h2>
              <Link
                href="/dashboard/todos"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#F26522] hover:underline"
              >
                Lihat Semua <ArrowRight size={13} />
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {openTodos.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-gray-100 bg-gray-50/60 px-3 py-2.5 hover:border-orange-200 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => updateTodoStatus(item.id, "Done")}
                      title="Tandai selesai"
                      aria-label={`Tandai ${item.title} selesai`}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors cursor-pointer ${
                        item.isOverdue
                          ? "border-rose-400 text-rose-500 hover:bg-rose-500 hover:text-white"
                          : "border-orange-400 text-[#F26522] hover:bg-[#F26522] hover:text-white"
                      }`}
                    >
                      <Check size={11} />
                    </button>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-gray-900">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-gray-500">
                        {item.meetingTitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-bold ${
                      item.isOverdue
                        ? "bg-rose-50 text-rose-700"
                        : "bg-orange-50 text-[#F26522]"
                    }`}
                  >
                    {item.dueShortLabel}
                  </span>
                </div>
              ))}
              {openTodos.length === 0 ? (
                <p className="py-8 text-center text-xs text-gray-400">
                  Semua Action Items telah selesai.
                </p>
              ) : null}
            </div>
          </div>
        </section>
      </div>

      {/* Row 3: 3 Cards (Recent Meetings + Task Status Donut + Recent Activity) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Meetings (5 rapat terakhir + status sesuai PRD) */}
        <section className="lg:col-span-5 rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">Rapat Terbaru</h2>
            <Link
              href="/dashboard/meetings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F26522] hover:underline"
            >
              Lihat Semua <ArrowRight size={13} />
            </Link>
          </div>

          <div className="mt-4 space-y-2.5">
            {filteredMeetings.slice(0, 5).map((meeting) => (
              <Link
                key={meeting.id}
                href={`/dashboard/meetings/${meeting.id}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 px-3 py-2.5 hover:border-orange-200 hover:bg-orange-50/30 transition-colors"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-gray-900">
                    {meeting.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    {meeting.dateLabel} · {meeting.durationMinutes} mnt
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${getMeetingStatusBadge(
                    meeting.status,
                  )}`}
                >
                  {meeting.status}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Task Status Donut matching template */}
        <section className="lg:col-span-3 rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs flex flex-col justify-between">
          <h2 className="text-base font-bold text-gray-900">
            Status Action Items
          </h2>

          <div className="relative mx-auto my-2 h-[165px] w-[165px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  dataKey="value"
                  innerRadius={52}
                  outerRadius={74}
                  paddingAngle={3}
                  stroke="none"
                >
                  {statusDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-gray-900">
                {filteredTodos.length}
              </span>
              <span className="text-[10px] font-medium text-gray-500">
                Total Tugas
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            {statusDistribution.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-xs"
              >
                <span className="inline-flex items-center gap-2 text-gray-600">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-bold text-gray-900">{item.percent}%</span>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Activity matching template */}
        <section className="lg:col-span-4 rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">
              Aktivitas Terbaru
            </h2>
            <Link
              href="/dashboard/integrations"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F26522] hover:underline"
            >
              Integrasi <ArrowRight size={13} />
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {activities.slice(0, 4).map((act) => (
              <div key={act.id} className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${act.actorBg}`}
                  >
                    {act.actorInitials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-900 truncate">
                      {act.actorName}
                    </p>
                    <p className="text-[11px] text-gray-500 line-clamp-2">
                      {act.actionText}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-[10px] font-medium text-gray-400">
                  {act.timeAgo}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Row 4: Full-Width Pastel 4-Column Kanban Board matching template bottom */}
      <section className="rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-gray-900">
              Papan Kanban Action Items
            </h2>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-[10px] font-bold text-[#F26522]">
              <Sparkles size={11} /> Ekstraksi AI &amp; Manual
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/todos"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F26522] hover:underline"
            >
              Lihat Papan Lengkap <ArrowRight size={13} />
            </Link>
            <button
              type="button"
              onClick={() => handleOpenAddTask("To Do")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F26522] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#DD5718] cursor-pointer"
            >
              <Plus size={14} /> Tambah Tugas
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {KANBAN_COLUMNS.map((col) => {
            const colTodos = filteredTodos.filter(
              (item) => item.status === col.status,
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
                className={`rounded-2xl border p-3.5 flex flex-col justify-between transition-all ${col.bgClass} ${
                  isDropTarget ? "ring-2 ring-[#F26522] ring-offset-1" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between px-1 mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${col.dotClass}`}
                      />
                      <h3 className="text-xs font-bold text-gray-900">
                        {col.label}
                      </h3>
                      <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-gray-600">
                        {colTodos.length}
                      </span>
                    </div>
                    <MoreHorizontal size={15} className="text-gray-400" />
                  </div>

                  <div className="space-y-2.5 min-h-[60px]">
                    {colTodos.slice(0, 3).map((item) => (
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
                        className={`rounded-xl border border-white/80 bg-white p-3 shadow-2xs hover:shadow-sm transition-all cursor-grab active:cursor-grabbing ${
                          draggedTodoId === item.id ? "opacity-50 scale-[0.98]" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-gray-900 leading-snug">
                            {item.title}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              cycleNextStatus(item.id, item.status)
                            }
                            title="Pindahkan ke tahap berikutnya"
                            className="shrink-0 rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-600 hover:bg-orange-100 hover:text-[#F26522] cursor-pointer"
                          >
                            Pindah →
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${getCategoryBadge(
                              item.categoryTag,
                            )}`}
                          >
                            {item.categoryTag}
                          </span>

                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-gray-400">
                              {item.dueShortLabel}
                            </span>
                            <span
                              title={item.assigneeName}
                              className={`flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold text-white ${item.assigneeColor}`}
                            >
                              {item.assigneeInitials}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenAddTask(col.status)}
                  className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl border border-dashed border-gray-300/80 bg-white/50 py-2 text-xs font-semibold text-gray-600 hover:bg-white hover:text-[#F26522] transition-colors cursor-pointer"
                >
                  <Plus size={13} /> Tambah tugas
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modal Tambah Tugas Cepat */}
      <AdminModal
        isOpen={addTaskStatus !== null}
        title="Tambah Action Item Baru"
        description={`Akan ditambahkan ke kolom "${addTaskStatus ?? "To Do"}".`}
        onClose={() => setAddTaskStatus(null)}
      >
        <form onSubmit={handleCreateTask} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Judul Tugas
            </label>
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Contoh: Kirim notulen ke Slack #product"
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs focus:border-[#F26522] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Catatan Singkat
            </label>
            <textarea
              rows={2}
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              placeholder="Deskripsi konteks rapat atau output yang diharapkan"
              className="w-full rounded-xl border border-gray-200 p-2.5 text-xs focus:border-[#F26522] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                PIC / Assignee
              </label>
              <select
                value={taskAssigneeId}
                onChange={(e) => setTaskAssigneeId(e.target.value)}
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
                value={taskPriority}
                onChange={(e) =>
                  setTaskPriority(e.target.value as TodoPriority)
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
                value={taskDueDate}
                onChange={(e) => setTaskDueDate(e.target.value)}
                className="h-9 w-full rounded-xl border border-gray-200 px-2 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddTaskStatus(null)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#F26522] px-4 py-2 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
            >
              Simpan Tugas
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
