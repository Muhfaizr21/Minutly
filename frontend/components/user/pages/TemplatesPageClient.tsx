"use client";

import React, { useState } from "react";
import { CheckCircle2, LayoutTemplate, Plus, Sparkles } from "lucide-react";
import { AdminModal } from "@/components/superadmin/AdminModal";
import { useUserWorkspace } from "@/hooks/useUserWorkspace";

export function TemplatesPageClient() {
  const { templates, createTemplate } = useUserWorkspace();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sectionsRaw, setSectionsRaw] = useState(
    "Ringkasan Eksekutif, Keputusan Utama, Risiko, Action Items",
  );
  const [aiInstruction, setAiInstruction] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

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
    setToastMsg("Template kustom berhasil ditambahkan.");
    window.setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Template Notulen &amp; Prompt Builder
          </h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Gunakan preset global standar atau rancang struktur section dan
            instruksi khusus AI untuk workflow n8n Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#F26522] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#DD5718] cursor-pointer"
        >
          <Plus size={14} /> Buat Custom Template
        </button>
      </div>

      {toastMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} /> {toastMsg}
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {templates.map((tpl) => (
          <article
            key={tpl.id}
            className="flex flex-col justify-between rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs hover:border-orange-200 transition-colors"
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
              <span className="font-semibold text-gray-600">Siap digunakan</span>
            </div>
          </article>
        ))}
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
