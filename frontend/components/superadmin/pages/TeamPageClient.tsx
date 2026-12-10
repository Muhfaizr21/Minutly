"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ShieldCheck, UserPlus } from "lucide-react";
import {
  fetchSuperadminTeam,
  inviteSuperadminAdmin,
  toggleSuperadminAdminStatus,
} from "@/lib/superadmin-api";
import type { InternalAdminUser } from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";
import { AdminModal } from "@/components/superadmin/AdminModal";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

const PERMISSION_MATRIX = [
  {
    feature: "Suspend / Aktifkan Workspace",
    owner: true,
    devops: false,
    finance: false,
    support: false,
  },
  {
    feature: "Retry Job Pipeline & System Config",
    owner: true,
    devops: true,
    finance: false,
    support: false,
  },
  {
    feature: "Edit Harga Paket, Kupon & Laporan Biaya AI",
    owner: true,
    devops: false,
    finance: true,
    support: false,
  },
  {
    feature: "Kompensasi Kuota & Dukungan Impersonasi",
    owner: true,
    devops: false,
    finance: false,
    support: true,
  },
] as const;

export function TeamPageClient() {
  const [admins, setAdmins] = useState<readonly InternalAdminUser[]>([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] =
    useState<InternalAdminUser["role"]>("Dukungan Pelanggan");
  const [feedback, setFeedback] = useState<string | null>(null);

  const reloadTeam = useCallback(async () => {
    const res = await fetchSuperadminTeam();
    if (res.success && res.data) {
      setAdmins(res.data);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchSuperadminTeam()
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        setAdmins(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const res = await inviteSuperadminAdmin({
      name: name.trim(),
      email: email.trim(),
      role,
    });
    if (!res.success) {
      setFeedback(res.error ?? "Gagal mengundang operator internal");
      return;
    }
    setName("");
    setEmail("");
    setInviteOpen(false);
    setFeedback(
      res.message ?? "Operator internal ditambahkan ke database PostgreSQL.",
    );
    await reloadTeam();
  };

  const handleToggleStatus = async (userId: string) => {
    const res = await toggleSuperadminAdminStatus(userId);
    if (!res.success) {
      setFeedback(res.error ?? "Tidak dapat mengubah status operator ini");
      return;
    }
    setFeedback(null);
    await reloadTeam();
  };

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Tim Admin Internal & RBAC"
        breadcrumb="Tim Admin & RBAC"
        primaryCtaLabel="Undang Admin"
        onPrimaryCtaClick={() => setInviteOpen(true)}
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        {feedback ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
            {feedback}
          </div>
        ) : null}

        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Daftar Operator Superadmin Minutly (PostgreSQL)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-[11px] font-bold uppercase text-gray-500">
                  <th className="pb-3">Nama &amp; Email</th>
                  <th className="pb-3">Peran Internal</th>
                  <th className="pb-3">2FA</th>
                  <th className="pb-3">IP Terakhir</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {admins.map((adm) => (
                  <tr key={adm.id}>
                    <td className="py-3.5">
                      <p className="font-bold text-gray-900">{adm.name}</p>
                      <p className="text-[11px] text-gray-500">{adm.email}</p>
                    </td>
                    <td className="py-3.5 font-semibold text-gray-700">
                      {adm.role}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          adm.twoFactorEnabled
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        <ShieldCheck size={11} />
                        {adm.twoFactorEnabled ? "Aktif" : "Belum 2FA"}
                      </span>
                    </td>
                    <td className="py-3.5 font-mono text-[11px] text-gray-500">
                      {adm.lastLoginIp}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(adm.id)}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                          adm.status === "Aktif"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {adm.status}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Matriks Hak Akses Role Internal (RBAC)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-[11px] font-bold uppercase text-gray-500">
                  <th className="pb-2.5">Izin Akses</th>
                  <th className="pb-2.5 text-center">Root Owner</th>
                  <th className="pb-2.5 text-center">DevOps</th>
                  <th className="pb-2.5 text-center">Keuangan</th>
                  <th className="pb-2.5 text-center">Dukungan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {PERMISSION_MATRIX.map((row) => (
                  <tr key={row.feature}>
                    <td className="py-3 font-semibold text-gray-800">
                      {row.feature}
                    </td>
                    <td className="py-3 text-center">
                      {row.owner ? "✅" : "—"}
                    </td>
                    <td className="py-3 text-center">
                      {row.devops ? "✅" : "—"}
                    </td>
                    <td className="py-3 text-center">
                      {row.finance ? "✅" : "—"}
                    </td>
                    <td className="py-3 text-center">
                      {row.support ? "✅" : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <AdminModal
        isOpen={inviteOpen}
        title="Undang Admin Internal Baru"
        description="Akun baru dibuat dengan password awal Minutly123! dan peran RBAC di PostgreSQL."
        onClose={() => setInviteOpen(false)}
      >
        <form onSubmit={handleInvite} className="flex flex-col gap-3.5">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Email Perusahaan
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Peran RBAC
            </label>
            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value as InternalAdminUser["role"])
              }
              className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs"
            >
              <option value="Pipeline DevOps">Pipeline DevOps</option>
              <option value="Keuangan & Billing">Keuangan &amp; Billing</option>
              <option value="Dukungan Pelanggan">Dukungan Pelanggan</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F26522] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              <UserPlus size={13} /> Kirim Undangan
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
