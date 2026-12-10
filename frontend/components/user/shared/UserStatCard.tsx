"use client";

import React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

interface UserStatCardProps {
  readonly label: string;
  readonly value: string | number;
  readonly unit?: string;
  readonly subtitle: string;
  readonly trendLabel?: string;
  readonly trendTone?: "positive" | "negative" | "neutral";
  readonly iconGradientClass: string;
  readonly icon: React.ReactNode;
}

export function UserStatCard({
  label,
  value,
  unit,
  subtitle,
  trendLabel,
  trendTone = "neutral",
  iconGradientClass,
  icon,
}: UserStatCardProps) {
  const trendClass =
    trendTone === "positive"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200/70"
      : trendTone === "negative"
        ? "bg-rose-50 text-rose-700 border-rose-200/70"
        : "bg-gray-100 text-gray-600 border-gray-200/70";

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-2xs hover:border-orange-200/80 transition-colors">
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm ${iconGradientClass}`}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-gray-500">{label}</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-gray-900">
            {value}
          </span>
          {unit ? (
            <span className="text-xs font-semibold text-gray-500">{unit}</span>
          ) : null}
          {trendLabel ? (
            <span
              className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[10px] font-bold ${trendClass}`}
            >
              {trendTone === "positive" ? (
                <ArrowUpRight size={11} />
              ) : trendTone === "negative" ? (
                <ArrowDownRight size={11} />
              ) : null}
              {trendLabel}
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 truncate text-[11px] text-gray-400">{subtitle}</p>
      </div>
    </div>
  );
}
