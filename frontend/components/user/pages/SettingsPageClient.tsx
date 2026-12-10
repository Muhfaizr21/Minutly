"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Globe,
  Lock,
  User,
} from "lucide-react";
import { ToggleSwitch } from "@/components/user/shared/ToggleSwitch";
import { UserPageHeader } from "@/components/user/shared/UserPageHeader";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import type { MeetingLanguage, WorkspaceSettings } from "@/types/user";

interface SettingsFormsProps {
  readonly settings: WorkspaceSettings;
  readonly onSaveSettings: (next: Partial<WorkspaceSettings>) => Promise<boolean>;
  readonly onUpdatePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<{ readonly ok: boolean; readonly error?: string }>;
}

function SettingsForms({
  settings,
  onSaveSettings,
  onUpdatePassword,
}: SettingsFormsProps) {
  const [fullName, setFullName] = useState(settings.fullName);
  const [jobTitle, setJobTitle] = useState(settings.jobTitle);
  const [workspaceName, setWorkspaceName] = useState(settings.workspaceName);
  const [defaultLanguage, setDefaultLanguage] = useState<MeetingLanguage>(
    settings.defaultLanguage,
  );
  const [timezone, setTimezone] = useState<WorkspaceSettings["timezone"]>(
    settings.timezone,
  );
  const [dailyReminderEnabled, setDailyReminderEnabled] = useState(
    settings.dailyReminderEnabled,
  );
  const [autoSyncOnComplete, setAutoSyncOnComplete] = useState(
    settings.autoSyncOnComplete,
  );
  const [reminderTime, setReminderTime] = useState(settings.reminderTime);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const handleSaveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const ok = await onSaveSettings({
      fullName: fullName.trim() || settings.fullName,
      jobTitle: jobTitle.trim() || settings.jobTitle,
      workspaceName: workspaceName.trim() || settings.workspaceName,
      defaultLanguage,
      timezone,
      dailyReminderEnabled,
      autoSyncOnComplete,
      reminderTime,
    });
    if (ok) {
      showToast(
        "Pengaturan profil, bahasa & zona waktu workspace tersimpan ke database.",
      );
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPwError(null);
    if (!currentPw || newPw.length < 8) {
      setPwError("Password baru minimal 8 karakter.");
      return;
    }
    if (newPw !== confirmPw) {
      setPwError("Konfirmasi password baru tidak cocok.");
      return;
    }
    const res = await onUpdatePassword(currentPw, newPw);
    if (!res.ok) {
      setPwError(res.error ?? "Gagal memperbarui password.");
      return;
    }
    setCurrentPw("");
    setNewPw("");
    setConfirmPw("");
    showToast("Password akun berhasil diperbarui dengan aman di PostgreSQL.");
  };

  return (
    <div className="space-y-5">
      {toastMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} /> {toastMsg}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <User size={16} className="text-[#F26522]" />
            <h2 className="text-sm font-bold text-gray-900">
              Profil &amp; Bahasa Transkripsi Default
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs focus:border-[#F26522] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Jabatan
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs focus:border-[#F26522] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Nama Workspace
              </label>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs focus:border-[#F26522] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Email Akun (Read-Only)
              </label>
              <input
                type="email"
                readOnly
                value={settings.email}
                className="h-9 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-xs text-gray-500"
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-gray-700 mb-1">
                <Globe size={12} className="text-gray-400" /> Bahasa Transkripsi
              </label>
              <select
                value={defaultLanguage}
                onChange={(e) =>
                  setDefaultLanguage(e.target.value as MeetingLanguage)
                }
                className="h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs"
              >
                <option value="ID">Bahasa Indonesia (ID)</option>
                <option value="EN">English (EN)</option>
                <option value="Auto">Auto / Campuran (ID + EN)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Zona Waktu (Akurasi Due Date)
              </label>
              <select
                value={timezone}
                onChange={(e) =>
                  setTimezone(e.target.value as WorkspaceSettings["timezone"])
                }
                className="h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs"
              >
                <option value="WIB (Asia/Jakarta)">WIB (Asia/Jakarta)</option>
                <option value="WITA (Asia/Makassar)">
                  WITA (Asia/Makassar)
                </option>
                <option value="WIT (Asia/Jayapura)">WIT (Asia/Jayapura)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-gray-100 bg-gray-50/70 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
                  <Bell size={13} className="text-[#F26522]" /> Pengingat To-Do
                  Harian
                </p>
                <p className="text-[11px] text-gray-500">
                  Kirim pengingat tenggat H-1 ke Email, Slack &amp; WhatsApp.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="h-8 rounded-lg border border-gray-200 bg-white px-2 text-xs font-semibold"
                />
                <ToggleSwitch
                  checked={dailyReminderEnabled}
                  label="Aktifkan pengingat harian"
                  onToggle={() => setDailyReminderEnabled((v) => !v)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-gray-200/60 pt-3">
              <div>
                <p className="text-xs font-bold text-gray-800">
                  Auto-Sync Notulen Setelah Rapat Selesai
                </p>
                <p className="text-[11px] text-gray-500">
                  Langsung distribusikan notulen ke integrasi aktif setelah selesai.
                </p>
              </div>
              <ToggleSwitch
                checked={autoSyncOnComplete}
                label="Aktifkan Auto-Sync setelah selesai"
                onToggle={() => setAutoSyncOnComplete((v) => !v)}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-[#F26522] to-[#FF7F3F] px-5 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-105 cursor-pointer"
            >
              Simpan Pengaturan
            </button>
          </div>
        </form>

        <form
          onSubmit={handleUpdatePassword}
          className="lg:col-span-5 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Lock size={16} className="text-[#F26522]" />
            <h2 className="text-sm font-bold text-gray-900">
              Keamanan &amp; Password
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Password Saat Ini
              </label>
              <input
                type="password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs focus:border-[#F26522] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Password Baru (min. 8 karakter)
              </label>
              <input
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs focus:border-[#F26522] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Konfirmasi Password Baru
              </label>
              <input
                type="password"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs focus:border-[#F26522] focus:outline-none"
              />
            </div>
          </div>

          {pwError ? (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700 border border-rose-200">
              <AlertCircle size={14} /> {pwError}
            </div>
          ) : null}

          <button
            type="submit"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer"
          >
            Perbarui Password
          </button>
        </form>
      </div>
    </div>
  );
}

export function SettingsPageClient() {
  const { settings, updateWorkspaceSettings, updateAccountPassword } =
    useUserWorkspace();

  return (
    <div className="space-y-5 max-w-5xl">
      <UserPageHeader
        breadcrumb="Settings"
        title="Pengaturan Akun & Preferensi Workspace"
        description="Atur identitas profil, bahasa transkripsi default, zona waktu agar due date AI presisi, dan keamanan akun."
      />

      <SettingsForms
        key={`${settings.email}|${settings.workspaceName}|${settings.timezone}`}
        settings={settings}
        onSaveSettings={updateWorkspaceSettings}
        onUpdatePassword={updateAccountPassword}
      />
    </div>
  );
}
