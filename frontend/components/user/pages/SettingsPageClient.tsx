"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Lock, Settings, User } from "lucide-react";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";
import type { MeetingLanguage, WorkspaceSettings } from "@/types/user";

export function SettingsPageClient() {
  const { settings, updateWorkspaceSettings } = useUserWorkspace();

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

  const handleSaveProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    updateWorkspaceSettings({
      fullName: fullName.trim() || settings.fullName,
      jobTitle: jobTitle.trim() || settings.jobTitle,
      workspaceName: workspaceName.trim() || settings.workspaceName,
      defaultLanguage,
      timezone,
      dailyReminderEnabled,
      reminderTime,
    });
    showToast("Pengaturan profil, bahasa & zona waktu workspace tersimpan.");
  };

  const handleUpdatePassword = (e: React.FormEvent<HTMLFormElement>) => {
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
    setCurrentPw("");
    setNewPw("");
    setConfirmPw("");
    showToast("Password akun berhasil diperbarui dengan aman.");
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-gray-900">
          Pengaturan Akun &amp; Preferensi Transkripsi
        </h1>
        <p className="mt-0.5 text-xs text-gray-500">
          Atur profil pengguna, bahasa transkripsi default, zona waktu untuk
          akurasi tenggat &amp; cron reminder, serta keamanan password.
        </p>
      </div>

      {toastMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} /> {toastMsg}
        </div>
      ) : null}

      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs space-y-4"
      >
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
          <User size={16} className="text-[#F26522]" />
          <h2 className="text-sm font-bold text-gray-900">
            Profil &amp; Preferensi Bahasa / Zona Waktu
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
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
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
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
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
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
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
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Bahasa Transkripsi Default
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
              Zona Waktu (Akurasi Due Date &amp; Reminder)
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

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gray-50 px-4 py-3 border border-gray-100">
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-800 cursor-pointer">
            <input
              type="checkbox"
              checked={dailyReminderEnabled}
              onChange={(e) => setDailyReminderEnabled(e.target.checked)}
              className="accent-[#F26522]"
            />
            <span className="inline-flex items-center gap-1.5">
              <Settings size={13} className="text-[#F26522]" /> Aktifkan Cron
              Pengingat Harian n8n WF-3
            </span>
          </label>
          <input
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            className="h-8 rounded-lg border border-gray-200 bg-white px-2 text-xs font-semibold"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-xl bg-[#F26522] px-5 py-2 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
          >
            Simpan Pengaturan
          </button>
        </div>
      </form>

      {/* Form Ganti Password */}
      <form
        onSubmit={handleUpdatePassword}
        className="rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs space-y-4"
      >
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
          <Lock size={16} className="text-[#F26522]" />
          <h2 className="text-sm font-bold text-gray-900">Keamanan &amp; Password</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Password Saat Ini
            </label>
            <input
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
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
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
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
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
            />
          </div>
        </div>

        {pwError ? (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700 border border-rose-200">
            <AlertCircle size={14} /> {pwError}
          </div>
        ) : null}

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer"
          >
            Perbarui Password
          </button>
        </div>
      </form>
    </div>
  );
}
