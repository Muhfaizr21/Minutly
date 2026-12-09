"use client";

import React from "react";
import Link from "next/link";
import { Calendar, Home, Plus } from "lucide-react";

export type ReportPeriod = "Mingguan" | "Bulanan" | "Tahunan";

interface PageHeaderBarProps {
  readonly title: string;
  readonly breadcrumb: string;
  readonly period?: ReportPeriod;
  readonly onPeriodChange?: (period: ReportPeriod) => void;
  readonly primaryCtaLabel?: string;
  readonly primaryCtaHref?: string;
  readonly onPrimaryCtaClick?: () => void;
}

export function PageHeaderBar({
  title,
  breadcrumb,
  period = "Bulanan",
  onPeriodChange,
  primaryCtaLabel = "Tambah Baru",
  primaryCtaHref,
  onPrimaryCtaClick,
}: PageHeaderBarProps) {
  const ctaContent = (
    <>
      <span>{primaryCtaLabel}</span>
      <Plus size={14} />
    </>
  );

  const ctaClass =
    "inline-flex h-9 items-center gap-1.5 rounded-md bg-[#F26522] px-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#dc5618] active:scale-[0.98] transition-all cursor-pointer";

  return (
    <div className="flex flex-col gap-3 px-4 sm:px-6 pt-5 pb-3 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="font-sans text-xl sm:text-[22px] font-bold tracking-tight text-gray-900">
          {title}
        </h1>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
          <Home size={12} className="text-gray-400" />
          <span>&gt;</span>
          <span>Superadmin</span>
          <span>&gt;</span>
          <span className="font-semibold text-gray-700">{breadcrumb}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="hidden sm:flex items-center -space-x-2 mr-1">
          {[
            { lbl: "NC", bg: "bg-[#F26522]" },
            { lbl: "KP", bg: "bg-[#1B4965]" },
            { lbl: "AS", bg: "bg-purple-600" },
            { lbl: "GC", bg: "bg-emerald-600" },
            { lbl: "+", bg: "bg-gray-900" },
          ].map((av) => (
            <span
              key={av.lbl}
              className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white ${av.bg}`}
            >
              {av.lbl}
            </span>
          ))}
        </div>

        <span className="inline-flex h-9 items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700">
          <Calendar size={13} className="text-gray-400" />
          <span>01/12/2026 - 10/12/2026</span>
        </span>

        {onPeriodChange ? (
          <select
            aria-label="Periode Laporan"
            value={period}
            onChange={(e) => onPeriodChange(e.target.value as ReportPeriod)}
            className="h-9 rounded-md border border-gray-200 bg-white px-2.5 text-xs font-semibold text-gray-700 focus:border-[#F26522] focus:outline-none cursor-pointer"
          >
            <option value="Mingguan">Laporan Mingguan</option>
            <option value="Bulanan">Laporan Bulanan</option>
            <option value="Tahunan">Laporan Tahunan</option>
          </select>
        ) : (
          <span className="hidden sm:inline-flex h-9 items-center rounded-md border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700">
            Laporan {period}
          </span>
        )}

        {primaryCtaHref ? (
          <Link href={primaryCtaHref} className={ctaClass}>
            {ctaContent}
          </Link>
        ) : (
          <button
            type="button"
            onClick={onPrimaryCtaClick}
            className={ctaClass}
          >
            {ctaContent}
          </button>
        )}
      </div>
    </div>
  );
}
