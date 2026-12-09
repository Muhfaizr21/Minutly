"use client";

import React, { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Save } from "lucide-react";
import { INITIAL_PROMPTS } from "@/lib/superadmin-data";
import type { MasterPromptItem } from "@/types/superadmin";
import { PageHeaderBar } from "@/components/superadmin/PageHeaderBar";

const CARD =
  "rounded-xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function PromptsPageClient() {
  const [prompts, setPrompts] =
    useState<readonly MasterPromptItem[]>(INITIAL_PROMPTS);
  const [savedId, setSavedId] = useState<string | null>(null);

  const handleModelChange = (id: string, model: string) => {
    setPrompts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, model } : item)),
    );
    setSavedId(id);
  };

  const handlePromptChange = (id: string, promptPreview: string) => {
    setPrompts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, promptPreview } : item)),
    );
    setSavedId(id);
  };

  const chartData = prompts.map((p) => ({
    name: p.targetPlan,
    runs: p.usageCount,
  }));

  return (
    <div className="flex flex-col">
      <PageHeaderBar
        title="Template & Prompt AI"
        breadcrumb="Template & Prompt AI"
        primaryCtaLabel="Simpan Semua"
        onPrimaryCtaClick={() => setSavedId("prm-1")}
      />

      <div className="flex flex-col gap-5 px-4 sm:px-6 pb-8 pt-2">
        <div className={CARD}>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Total Eksekusi System Prompt n8n per Paket
          </h2>
          <div className="h-[175px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={36}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F1F5F9"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#6B7280" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#9CA3AF" }}
                />
                <Tooltip
                  contentStyle={{
                    fontSize: "12px",
                    borderRadius: "10px",
                    border: "1px solid #E5E7EB",
                  }}
                />
                <Bar
                  dataKey="runs"
                  name="Jumlah Eksekusi"
                  fill="#F26522"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {prompts.map((item) => (
            <div key={item.id} className={CARD}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    {item.name}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Target Paket: <strong>{item.targetPlan}</strong> ·{" "}
                    {item.usageCount.toLocaleString("id-ID")} eksekusi
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Model LLM untuk ${item.name}`}
                    value={item.model}
                    onChange={(e) => handleModelChange(item.id, e.target.value)}
                    className="h-8 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-semibold text-gray-700 focus:border-[#F26522] focus:outline-none"
                  >
                    <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                    <option value="gpt-4o-mini">gpt-4o-mini</option>
                    <option value="claude-sonnet-4">claude-sonnet-4</option>
                  </select>
                  {savedId === item.id ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <Save size={12} /> Tersimpan
                    </span>
                  ) : null}
                </div>
              </div>

              <textarea
                rows={3}
                value={item.promptPreview}
                onChange={(e) => handlePromptChange(item.id, e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 p-3 font-mono text-xs text-gray-700 focus:border-[#F26522] focus:bg-white focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
