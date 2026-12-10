"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  LayoutGrid,
  List,
  Mail,
  Search,
  Shield,
  Trash2,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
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
import { ChartTooltip } from "@/components/user/shared/ChartTooltip";
import { UserPageHeader } from "@/components/user/shared/UserPageHeader";
import { UserStatCard } from "@/components/user/shared/UserStatCard";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import { exportRowsToCsv } from "@/lib/csv-export";
import type { TeamMemberRole, TeamPresenceStatus } from "@/types/user";

export function TeamPageClient() {
  const {
    teamMembers,
    inviteTeamMember,
    updateMemberRole,
    removeTeamMember,
  } = useUserWorkspace();

  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | TeamMemberRole>("ALL");
  const [presenceFilter, setPresenceFilter] = useState<
    "ALL" | TeamPresenceStatus
  >("ALL");

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [role, setRole] = useState<TeamMemberRole>("Member");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teamMembers.filter((m) => {
      if (roleFilter !== "ALL" && m.role !== roleFilter) return false;
      if (presenceFilter !== "ALL" && m.presence !== presenceFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q)
      );
    });
  }, [teamMembers, search, roleFilter, presenceFilter]);

  const metrics = useMemo(() => {
    const onlineCount = teamMembers.filter(
      (m) => m.presence === "Online",
    ).length;
    const totalCompleted = teamMembers.reduce(
      (acc, m) => acc + m.completedTodos,
      0,
    );
    const totalOpen = teamMembers.reduce((acc, m) => acc + m.openTodos, 0);
    const completionPct = Math.round(
      (totalCompleted / Math.max(1, totalCompleted + totalOpen)) * 100,
    );
    const adminCount = teamMembers.filter(
      (m) => m.role === "Owner" || m.role === "Admin",
    ).length;

    return {
      onlineCount,
      totalCompleted,
      totalOpen,
      completionPct,
      adminCount,
    };
  }, [teamMembers]);

  const roleDistribution = useMemo(() => {
    const owners = teamMembers.filter((m) => m.role === "Owner").length;
    const admins = teamMembers.filter((m) => m.role === "Admin").length;
    const members = teamMembers.filter((m) => m.role === "Member").length;
    return [
      { name: "Owner", value: owners, color: "#F26522" },
      { name: "Admin", value: admins, color: "#3B82F6" },
      { name: "Member", value: members, color: "#10B981" },
    ];
  }, [teamMembers]);

  const workloadChartData = useMemo(
    () =>
      teamMembers.map((m) => ({
        name: m.name.split(" ")[0],
        Selesai: m.completedTodos,
        Aktif: m.openTodos,
      })),
    [teamMembers],
  );

  const handleInviteSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    inviteTeamMember(name, email, title, role);
    setIsInviteOpen(false);
    setName("");
    setEmail("");
    setTitle("");
    showToast("Undangan anggota baru dikirim dan siap dipilih sebagai PIC.");
  };

  const handleExportTeam = () => {
    exportRowsToCsv(
      "minutly-team-members.csv",
      ["Nama", "Email", "Jabatan", "Role", "Status", "To-Do Aktif", "Selesai"],
      filteredMembers.map((m) => [
        m.name,
        m.email,
        m.title,
        m.role,
        m.presence,
        m.openTodos,
        m.completedTodos,
      ]),
    );
    showToast("Daftar anggota tim berhasil diekspor ke CSV.");
  };

  return (
    <div className="space-y-5">
      <UserPageHeader
        breadcrumb="Team"
        title="Anggota Tim & Referensi PIC"
        description="Kelola hak akses Workspace (Owner, Admin, Member) serta pantau kapasitas & penyelesaian Action Items per PIC."
        actions={
          <>
            <button
              type="button"
              onClick={handleExportTeam}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              <Download size={14} /> Ekspor CSV
            </button>
            <button
              type="button"
              onClick={() => setIsInviteOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F26522] to-[#FF7F3F] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-105 cursor-pointer"
            >
              <UserPlus size={14} /> Undang Anggota
            </button>
          </>
        }
      />

      {toastMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} /> {toastMsg}
        </div>
      ) : null}

      {/* Row 1: 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <UserStatCard
          label="Total Anggota Workspace"
          value={teamMembers.length}
          subtitle={`${metrics.adminCount} Admin · ${teamMembers.length - metrics.adminCount} Member`}
          iconGradientClass="bg-gradient-to-br from-[#F26522] to-[#FF8A4C] shadow-orange-500/20"
          icon={<Users size={20} />}
        />
        <UserStatCard
          label="Sedang Online"
          value={metrics.onlineCount}
          subtitle="Siap menerima penugasan PIC"
          trendLabel="Aktif"
          trendTone="positive"
          iconGradientClass="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20"
          icon={<UserCheck size={20} />}
        />
        <UserStatCard
          label="Total Action Items Selesai"
          value={metrics.totalCompleted}
          subtitle={`${metrics.totalOpen} tugas masih berjalan`}
          trendLabel="18%"
          trendTone="positive"
          iconGradientClass="bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/20"
          icon={<TrendingUp size={20} />}
        />
        <UserStatCard
          label="Rasio Ketuntasan Tim"
          value={`${metrics.completionPct}%`}
          subtitle="Rata-rata penyelesaian PIC"
          trendLabel="Stabil"
          trendTone="neutral"
          iconGradientClass="bg-gradient-to-br from-violet-500 to-purple-600 shadow-purple-500/20"
          icon={<Shield size={20} />}
        />
      </div>

      {/* Row 2: Dual Analytics Bento (BarChart 8 cols + Role Donut 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                Distribusi Penyelesaian To-Do per PIC
              </h2>
              <p className="text-[11px] text-gray-500">
                Perbandingan Action Items selesai vs beban tugas aktif tiap
                anggota tim.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-gray-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#F26522]" /> Selesai
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#FED7AA]" /> Aktif
              </span>
            </div>
          </div>

          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={workloadChartData}
                barGap={6}
                margin={{ top: 6, right: 12, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F1F5F9"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#64748B", fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#FFF7F2" }}
                  content={<ChartTooltip unitSuffix="tugas" />}
                />
                <Bar
                  dataKey="Selesai"
                  fill="#F26522"
                  barSize={22}
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="Aktif"
                  fill="#FDBA74"
                  barSize={22}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-gray-900">
              Komposisi Role Workspace
            </h2>
            <p className="text-[11px] text-gray-500">
              Kontrol hak akses admin &amp; kolaborator.
            </p>
          </div>

          <div className="relative mx-auto my-2 h-[145px] w-[145px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleDistribution}
                  dataKey="value"
                  innerRadius={45}
                  outerRadius={66}
                  paddingAngle={4}
                  stroke="none"
                >
                  {roleDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip unitSuffix="orang" />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-gray-900">
                {teamMembers.length}
              </span>
              <span className="text-[10px] font-medium text-gray-400">
                Anggota
              </span>
            </div>
          </div>

          <div className="space-y-1.5 border-t border-gray-100 pt-3">
            {roleDistribution.map((item) => (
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
                <span className="font-bold text-gray-900">
                  {item.value} akun
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200/80 bg-white p-3.5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, jabatan, atau email..."
              className="h-9 w-full rounded-xl border border-gray-200 bg-gray-50/70 pl-9 pr-3 text-xs focus:border-[#F26522] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value as "ALL" | TeamMemberRole)
            }
            aria-label="Filter role anggota"
            className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-700"
          >
            <option value="ALL">Semua Role</option>
            <option value="Owner">Owner</option>
            <option value="Admin">Admin</option>
            <option value="Member">Member</option>
          </select>

          <select
            value={presenceFilter}
            onChange={(e) =>
              setPresenceFilter(e.target.value as "ALL" | TeamPresenceStatus)
            }
            aria-label="Filter status kehadiran"
            className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-700"
          >
            <option value="ALL">Semua Status</option>
            <option value="Online">Online</option>
            <option value="In Meeting">In Meeting</option>
            <option value="Offline">Offline</option>
          </select>
        </div>

        <div className="flex rounded-xl border border-gray-200 bg-gray-50 p-1">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
              viewMode === "table"
                ? "bg-white text-[#F26522] shadow-2xs"
                : "text-gray-500"
            }`}
          >
            <List size={13} /> Tabel
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
              viewMode === "grid"
                ? "bg-white text-[#F26522] shadow-2xs"
                : "text-gray-500"
            }`}
          >
            <LayoutGrid size={13} /> Kartu
          </button>
        </div>
      </div>

      {/* Member Directory: Table or Card Grid */}
      {viewMode === "table" ? (
        <section className="overflow-x-auto rounded-2xl border border-gray-200/80 bg-white shadow-2xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                <th className="p-4">Anggota &amp; Jabatan</th>
                <th className="p-4">Kehadiran</th>
                <th className="p-4">Progres Action Items</th>
                <th className="p-4">Role Akses</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {filteredMembers.map((member) => {
                const total = Math.max(
                  1,
                  member.completedTodos + member.openTodos,
                );
                const pct = Math.round((member.completedTodos / total) * 100);
                return (
                  <tr
                    key={member.id}
                    className="hover:bg-orange-50/30 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-2xs ${member.avatarBg}`}
                        >
                          {member.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900">
                            {member.name}
                          </p>
                          <p className="flex items-center gap-1.5 text-[11px] text-gray-500">
                            <span>{member.title}</span>
                            <span>·</span>
                            <span className="text-gray-400">{member.email}</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          member.presence === "Online"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : member.presence === "In Meeting"
                              ? "border-amber-200 bg-amber-50 text-amber-700"
                              : "border-gray-200 bg-gray-50 text-gray-500"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            member.presence === "Online"
                              ? "bg-emerald-500"
                              : member.presence === "In Meeting"
                                ? "bg-amber-500"
                                : "bg-gray-400"
                          }`}
                        />
                        {member.presence}
                      </span>
                    </td>
                    <td className="p-4 min-w-[200px]">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-semibold text-gray-800">
                          {member.completedTodos} selesai · {member.openTodos}{" "}
                          aktif
                        </span>
                        <span className="font-bold text-[#F26522]">{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#F26522] to-amber-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td className="p-4">
                      {member.role === "Owner" ? (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-bold text-[#F26522]">
                          Owner
                        </span>
                      ) : (
                        <select
                          value={member.role}
                          onChange={(e) =>
                            updateMemberRole(
                              member.id,
                              e.target.value as TeamMemberRole,
                            )
                          }
                          aria-label={`Ubah role ${member.name}`}
                          className="h-8 rounded-lg border border-gray-200 bg-gray-50/80 px-2.5 text-xs font-semibold text-gray-800 hover:border-orange-300 focus:border-[#F26522] focus:outline-none cursor-pointer"
                        >
                          <option value="Admin">Admin</option>
                          <option value="Member">Member</option>
                        </select>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      {member.role !== "Owner" ? (
                        <button
                          type="button"
                          onClick={() => {
                            removeTeamMember(member.id);
                            showToast(`${member.name} dihapus dari workspace.`);
                          }}
                          title="Hapus anggota"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200/80 text-gray-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : (
                        <span className="rounded-md bg-gray-100 px-2 py-1 text-[10px] font-semibold text-gray-500">
                          Utama
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredMembers.map((member) => {
            const total = Math.max(1, member.completedTodos + member.openTodos);
            const pct = Math.round((member.completedTodos / total) * 100);
            return (
              <div
                key={member.id}
                className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs hover:border-orange-200 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-white ${member.avatarBg}`}
                    >
                      {member.initials}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-gray-900">
                        {member.name}
                      </h3>
                      <p className="text-xs text-gray-500">{member.title}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[10px] font-bold text-[#F26522]">
                    {member.role}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-xs text-gray-500">
                  <Mail size={13} className="text-gray-400" /> {member.email}
                </div>

                <div className="mt-4 rounded-xl bg-gray-50 p-3">
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="font-semibold text-gray-700">
                      Kapasitas Action Items
                    </span>
                    <span className="font-bold text-[#F26522]">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200/80">
                    <div
                      className="h-full rounded-full bg-[#F26522]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-gray-500">
                    {member.completedTodos} selesai · {member.openTodos} aktif
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AdminModal
        isOpen={isInviteOpen}
        title="Undang Anggota Tim"
        description="Anggota baru langsung tersedia di dropdown PIC pada modul Action Items."
        onClose={() => setIsInviteOpen(false)}
      >
        <form onSubmit={handleInviteSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Farhan Akbar"
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Email Kerja
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="farhan@arkana.id"
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Jabatan
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="QA Engineer"
                className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as TeamMemberRole)}
                className="h-9 w-full rounded-xl border border-gray-200 bg-white px-2.5 text-xs"
              >
                <option value="Member">Member</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsInviteOpen(false)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#F26522] px-4 py-2 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
            >
              Kirim Undangan
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
