"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  FileText,
  Layers,
  LayoutTemplate,
  Plus,
  Sparkles,
} from "lucide-react";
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
import { ChartTooltip } from "@/components/user/shared/ChartTooltip";
import { UserPageHeader } from "@/components/user/shared/UserPageHeader";
import { UserStatCard } from "@/components/user/shared/UserStatCard";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";

export function TemplatesPageClient() {
  const { templates, createTemplate, openNewMeetingModal } = useUserWorkspace();

  const [categoryFilter, setCategoryFilter] = useState<
    "ALL" | "Preset Global" | "Custom Workspace"
  >("ALL");
  const [selectedId, setSelectedId] = useState<string>(templates[0]?.id ?? "");
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sectionsRaw, setSectionsRaw] = useState(
    "Ringkasan Eksekutif, Keputusan Utama, Risiko, Action Items",
  );
  const [aiInstruction, setAiInstruction] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const filteredTemplates = useMemo(() => {
    if (categoryFilter === "ALL") return templates;
    return templates.filter((t) => t.category === categoryFilter);
  }, [templates, categoryFilter]);

  const activeTemplate = useMemo(
    () =>
      templates.find((t) => t.id === selectedId) ??
      filteredTemplates[0] ??
      templates[0],
    [templates, filteredTemplates, selectedId],
  );

  const stats = useMemo(() => {
    const presetCount = templates.filter(
      (t) => t.category === "Preset Global",
    ).length;
    const customCount = templates.filter(
      (t) => t.category === "Custom Workspace",
    ).length;
    const totalUsage = templates.reduce((acc, t) => acc + t.usageCount, 0);
    return { presetCount, customCount, totalUsage };
  }, [templates]);

  const usageChartData = useMemo(
    () =>
      templates.map((t) => ({
        name: t.name,
        Dipakai: t.usageCount,
      })),
    [templates],
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    const sections = sectionsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    createTemplate({
      name: name.trim(),
      description:
        description.trim() || "Template kustom untuk struktur notulen tim.",
      sections: sections.length > 0 ? sections : ["Ringkasan", "Action Items"],
      aiInstruction:
        aiInstruction.trim() ||
        "Susun poin ringkas dan identifikasi Action Items lengkap dengan PIC.",
    });
    setIsOpen(false);
    setName("");
    setDescription("");
    setAiInstruction("");
    setToastMsg("Template kustom berhasil ditambahkan ke workspace.");
    window.setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <div className="space-y-5">
      <UserPageHeader
        breadcrumb="Templates"
        title="Template Notulen & Custom Builder"
        description="Gunakan preset global standar atau rancang struktur section dan instruksi LLM khusus untuk workflow n8n Anda."
        actions={
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F26522] to-[#FF7F3F] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-105 cursor-pointer"
          >
            <Plus size={14} /> Buat Custom Template
          </button>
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
          label="Total Template Tersedia"
          value={templates.length}
          subtitle="Siap dipilih saat New Meeting"
          iconGradientClass="bg-gradient-to-br from-[#F26522] to-[#FF8A4C] shadow-orange-500/20"
          icon={<LayoutTemplate size={20} />}
        />
        <UserStatCard
          label="Preset Global Minutly"
          value={stats.presetCount}
          subtitle="General, Standup, Sales, 1-on-1, Interview"
          iconGradientClass="bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/20"
          icon={<Layers size={20} />}
        />
        <UserStatCard
          label="Custom Workspace"
          value={stats.customCount}
          subtitle="Template buatan tim Anda"
          iconGradientClass="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20"
          icon={<FileText size={20} />}
        />
        <UserStatCard
          label="Total Eksekusi Prompt"
          value={stats.totalUsage}
          unit="kali"
          subtitle="Akumulasi ekstraksi WF-1"
          trendLabel="16%"
          trendTone="positive"
          iconGradientClass="bg-gradient-to-br from-violet-500 to-purple-600 shadow-purple-500/20"
          icon={<Sparkles size={20} />}
        />
      </div>

      {/* Row 2: Usage BarChart (7 cols) + Live Template Preview (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-gray-900">
              Popularitas Penggunaan Template
            </h2>
            <p className="text-[11px] text-gray-500">
              Jumlah notulen rapat yang diproses berdasarkan pilihan template.
            </p>
          </div>
          <div className="h-[195px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={usageChartData}
                margin={{ top: 6, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F1F5F9"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: "#64748B" }}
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
                  content={<ChartTooltip unitSuffix="kali" />}
                />
                <Bar
                  dataKey="Dipakai"
                  fill="#F26522"
                  barSize={26}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {activeTemplate ? (
          <section className="lg:col-span-5 rounded-2xl border border-orange-200/80 bg-gradient-to-br from-white to-[#FFF8F3] p-5 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#F26522] uppercase">
                  <Eye size={13} /> Pratinjau Struktur Output
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-gray-700 border border-orange-100">
                  {activeTemplate.category}
                </span>
              </div>
              <h2 className="mt-2 text-base font-bold text-gray-900">
                {activeTemplate.name}
              </h2>
              <p className="mt-1 text-xs text-gray-600">
                {activeTemplate.description}
              </p>

              <div className="mt-3 space-y-1.5">
                <p className="text-[10px] font-bold uppercase text-gray-400">
                  Urutan Section Notulen
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeTemplate.sections.map((sec, idx) => (
                    <span
                      key={sec}
                      className="rounded-lg border border-orange-200/70 bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-800"
                    >
                      {idx + 1}. {sec}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={openNewMeetingModal}
              className="mt-4 w-full rounded-xl bg-[#F26522] py-2 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
            >
              Gunakan Template Ini di Rapat Baru
            </button>
          </section>
        ) : null}
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", "Preset Global", "Custom Workspace"] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              categoryFilter === cat
                ? "bg-[#F26522] text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:bg-orange-50"
            }`}
          >
            {cat === "ALL" ? "Semua Template" : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredTemplates.map((tpl) => {
          const isSelected = activeTemplate?.id === tpl.id;
          return (
            <article
              key={tpl.id}
              onClick={() => setSelectedId(tpl.id)}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-2xs transition-all cursor-pointer ${
                isSelected
                  ? "border-[#F26522] ring-2 ring-orange-100"
                  : "border-gray-200/80 hover:border-orange-200"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#F26522]">
                    <LayoutTemplate size={18} />
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      tpl.category === "Preset Global"
                        ? "bg-gray-100 text-gray-700"
                        : "bg-orange-50 text-[#F26522]"
                    }`}
                  >
                    {tpl.category}
                  </span>
                </div>

                <h2 className="mt-3 text-sm font-bold text-gray-900">
                  {tpl.name}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-gray-500">
                  {tpl.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tpl.sections.map((sec) => (
                    <span
                      key={sec}
                      className="rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-700"
                    >
                      {sec}
                    </span>
                  ))}
                </div>

                <div className="mt-3 rounded-xl bg-[#FFF8F3] p-3 border border-orange-100/80">
                  <p className="flex items-center gap-1 text-[10px] font-bold text-[#F26522] uppercase">
                    <Sparkles size={11} /> Instruksi Khusus AI
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-gray-600">
                    {tpl.aiInstruction}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-[11px] text-gray-400">
                <span>Dipakai {tpl.usageCount} kali</span>
                <span className="font-semibold text-[#F26522]">
                  {isSelected ? "Sedang Dipratinjau" : "Klik Pratinjau"}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      <AdminModal
        isOpen={isOpen}
        title="Custom Template Builder"
        description="Tentukan struktur section notulen dan prompt instruksi LLM."
        onClose={() => setIsOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Nama Template
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Sprint Retrospective"
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Deskripsi Singkat
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Kapan template ini digunakan oleh tim"
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Struktur Section (pisahkan dengan koma)
            </label>
            <input
              type="text"
              value={sectionsRaw}
              onChange={(e) => setSectionsRaw(e.target.value)}
              className="h-9 w-full rounded-xl border border-gray-200 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Instruksi Khusus AI (System Prompt)
            </label>
            <textarea
              rows={3}
              value={aiInstruction}
              onChange={(e) => setAiInstruction(e.target.value)}
              placeholder="Contoh: Fokuskan poin pada metrik konversi & owner tugas."
              className="w-full rounded-xl border border-gray-200 p-2.5 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#F26522] px-4 py-2 text-xs font-semibold text-white hover:bg-[#DD5718] cursor-pointer"
            >
              Simpan Template
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
