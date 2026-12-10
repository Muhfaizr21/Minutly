"use client";

import React from "react";

interface TooltipPayloadEntry {
  readonly name?: string;
  readonly value?: number | string;
  readonly color?: string;
  readonly dataKey?: string;
}

interface ChartTooltipProps {
  readonly active?: boolean;
  readonly label?: string;
  readonly payload?: readonly TooltipPayloadEntry[];
  readonly unitSuffix?: string;
}

export function ChartTooltip({
  active,
  label,
  payload,
  unitSuffix = "",
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-gray-800/40 bg-[#181D27]/95 px-3 py-2.5 text-white shadow-xl backdrop-blur-sm">
      {label ? (
        <p className="mb-1.5 border-b border-white/10 pb-1 text-[11px] font-bold text-gray-200">
          {label}
        </p>
      ) : null}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div
            key={`${entry.dataKey ?? entry.name ?? idx}`}
            className="flex items-center justify-between gap-4 text-[11px]"
          >
            <span className="inline-flex items-center gap-1.5 text-gray-300">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color ?? "#F26522" }}
              />
              {entry.name}
            </span>
            <span className="font-bold text-white tabular-nums">
              {entry.value}
              {unitSuffix ? ` ${unitSuffix}` : ""}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
