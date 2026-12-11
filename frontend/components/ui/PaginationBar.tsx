"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationMeta } from "@/lib/api-client";

interface PaginationBarProps {
  readonly pagination?: PaginationMeta | null;
  readonly onPageChange: (nextPage: number) => void;
  readonly itemLabel?: string;
}

export function PaginationBar({
  pagination,
  onPageChange,
  itemLabel = "data",
}: PaginationBarProps) {
  if (!pagination || pagination.totalItems === 0) return null;

  const { page, limit, totalItems, totalPages, hasNext, hasPrev } = pagination;
  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(totalItems, page * limit);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3 text-xs text-gray-500">
      <span>
        Menampilkan <strong className="text-gray-800">{startItem}</strong>–
        <strong className="text-gray-800">{endItem}</strong> dari{" "}
        <strong className="text-gray-800">{totalItems}</strong> {itemLabel}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!hasPrev}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
        >
          <ChevronLeft size={13} /> Sebelumnya
        </button>
        <span className="px-1 font-semibold text-gray-700">
          Hal. {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={!hasNext}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
        >
          Berikutnya <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}
