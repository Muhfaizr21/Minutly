import React from "react";
import { EDITORIAL_MID_QUOTE } from "@/lib/landing-data";

export function EditorialQuoteSection() {
  return (
    <section className="px-4 sm:px-6 py-6 md:py-10">
      <div className="bg-foundation rounded-xl py-6 px-6 md:px-20 flex flex-col items-center gap-5 max-w-[1280px] mx-auto overflow-hidden">
        <div className="h-11 flex items-center justify-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 shadow-border-subtle">
            <span className="h-2 w-2 rounded-full bg-[#B26BF5]" />
            <span className="font-heading text-base font-medium text-ink-800">
              {EDITORIAL_MID_QUOTE.companyName}
            </span>
          </span>
        </div>

        <blockquote className="max-w-[672px] font-heading text-[24px] md:text-[28px] leading-[1.35] tracking-[-0.64px] text-primary text-center flex flex-col gap-2.5">
          <p>{EDITORIAL_MID_QUOTE.line1}</p>
          <p>{EDITORIAL_MID_QUOTE.line2}</p>
        </blockquote>

        <div className="w-10 h-px bg-border-default" />

        <div className="flex flex-col items-center gap-1.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-800 text-xs font-extrabold text-white shadow-border-subtle">
            {EDITORIAL_MID_QUOTE.authorInitials}
          </div>
          <div className="flex flex-col items-center gap-0.5 text-secondary text-sm md:text-base">
            <span className="font-bold text-primary">
              {EDITORIAL_MID_QUOTE.authorName}
            </span>
            <span className="text-center">{EDITORIAL_MID_QUOTE.authorRole}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
