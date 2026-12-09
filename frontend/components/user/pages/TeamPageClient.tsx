"use client";

import React, { useState } from "react";
import { CheckCircle2, Trash2, UserPlus, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AdminModal } from "@/components/superadmin/AdminModal";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import type { TeamMemberRole } from "@/types/user";

export function TeamPageClient() {
  const {
    teamMembers,
    inviteTeamMember,
    updateMemberRole,
    removeTeamMember,
  } = useUserWorkspace();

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

  const handleInviteSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    inviteTeamMember(name, email, title, role);
    setIsInviteOpen(false);
    setName("");
    setEmail("");
    setTitle("");
    showToast("Undangan anggota baru telah dikirim dan siap menjadi PIC To-Do.");
  };

  const workloadChartData = teamMembers.map((m) => ({
    name: m.name.split(" ")[0],
    selesai: m.completedTodos,
    terbuka: m.openTodos,
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Anggota Tim &amp; Referensi PIC
          </h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Kelola role Workspace (Owner, Admin, Member) serta pantau beban
            Action Items per anggota.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsInviteOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#F26522] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#DD5718] cursor-pointer"
        >
          <UserPlus size={14} /> Undang Anggota
        </button>
      </div>

      {toastMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} /> {toastMsg}
        </div>
      ) : null}

      {/* Recharts Distribusi Beban Kerja PIC */}
      <section className="rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-[#F26522]" />
            <h2 className="text-sm font-bold text-gray-900">
              Distribusi Penyelesaian To-Do per PIC
            </h2>
          </div>
          <span className="text-xs font-semibold text-gray-500">
            {teamMembers.length} Anggota Aktif
          </span>
        </div>

        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={workloadChartData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip />
              <Bar dataKey="selesai" name="Selesai" fill="#F26522" radius={[6, 6, 0, 0]} />
              <Bar dataKey="terbuka" name="Aktif" fill="#FDBA74" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Tabel Anggota Tim */}
      <section className="overflow-x-auto rounded-2xl border border-gray-200/70 bg-white shadow-2xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/80 text-[11px] font-bold text-gray-500 uppercase">
              <th className="p-3.5">Anggota</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">To-Do Aktif / Selesai</th>
              <th className="p-3.5">Role Akses</th>
              <th className="p-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {teamMembers.map((member) => (
              <tr key={member.id} className="hover:bg-orange-50/20">
                <td className="p-3.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${member.avatarBg}`}
                    >
                      {member.initials}
                    </span>
                    <div>
                      <p className="font-bold text-gray-900">{member.name}</p>
                      <p className="text-[11px] text-gray-500">
                        {member.title} · {member.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      member.presence === "Online"
                        ? "bg-emerald-50 text-emerald-700"
                        : member.presence === "In Meeting"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {member.presence}
                  </span>
                </td>
                <td className="p-3.5 text-gray-700 font-semibold">
                  {member.openTodos} open · {member.completedTodos} selesai
                </td>
                <td className="p-3.5">
                  {member.role === "Owner" ? (
                    <span className="rounded-lg bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-[#F26522]">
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
                      className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-semibold"
                    >
                      <option value="Admin">Admin</option>
                      <option value="Member">Member</option>
                    </select>
                  )}
                </td>
                <td className="p-3.5 text-right">
                  {member.role !== "Owner" ? (
                    <button
                      type="button"
                      onClick={() => {
                        removeTeamMember(member.id);
                        showToast(`${member.name} dihapus dari workspace.`);
                      }}
                      title="Hapus anggota"
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  ) : (
                    <span className="text-[11px] text-gray-400">Utama</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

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
