"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { FLOATING_WORKSPACE_BADGES } from "@/lib/landing-data";
import type { FloatingWorkspaceBadge } from "@/types/landing";
import { Button } from "@/components/ui/Button";

const VISIBILITY_MAP: Record<FloatingWorkspaceBadge["visibility"], string> = {
  all: "flex",
  md: "hidden md:flex",
  xl: "hidden xl:flex",
};

function FloatingBadgePill({
  badge,
  index,
}: {
  readonly badge: FloatingWorkspaceBadge;
  readonly index: number;
}) {
  const [hovered, setHovered] = useState(false);
  const tilt = ((index % 5) - 2) * 1.5;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 16 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: index * 0.04 }}
      style={{
        top: badge.position.top,
        left: badge.position.left,
        right: badge.position.right,
        rotate: `${tilt}deg`,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`absolute z-10 ${VISIBILITY_MAP[badge.visibility]} pointer-events-auto`}
    >
      <div className="relative">
        <div className="flex items-center gap-1.5 pl-[4px] pr-2.5 py-[4px] bg-page rounded-2xl shadow-border-default transition-transform duration-200 hover:scale-105 cursor-pointer">
          <span
            className={`flex h-7 w-7 md:h-8 md:w-8 items-center justify-center rounded-xl text-[11px] font-extrabold ${badge.avatarBg}`}
          >
            {badge.initials}
          </span>
          <span className="font-body text-xs sm:text-sm font-bold text-secondary whitespace-nowrap">
            {badge.label}
          </span>
        </div>

        {hovered ? (
          <div className="absolute left-1/2 -top-9 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink-900 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg">
            {badge.roleTag}
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}

export function BottomParallaxCTA() {
  return (
    <section
      id="bottom-cta"
      className="relative min-h-[680px] md:min-h-[760px] flex items-center justify-center overflow-hidden py-24"
    >
      {/* Radial Purple & Orange Blooming Blobs */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0px, black 140px, black calc(100% - 140px), transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0px, black 140px, black calc(100% - 140px), transparent 100%)",
        }}
        aria-hidden="true"
      >
        <div
          style={{
            top: "-10%",
            left: "12%",
            opacity: 0.44,
            backgroundColor: "#B26BF5",
            filter: "blur(120px)",
          }}
          className="absolute h-[38vw] w-[38vw] min-h-[260px] min-w-[260px] rounded-full"
        />
        <div
          style={{
            bottom: "-10%",
            right: "12%",
            opacity: 0.46,
            backgroundColor: "#FF9147",
            filter: "blur(120px)",
          }}
          className="absolute h-[38vw] w-[38vw] min-h-[260px] min-w-[260px] rounded-full"
        />
      </div>

      {/* 11 Floating Workspace & Integration Pills */}
      <div className="pointer-events-none absolute inset-0 mx-auto h-full w-full max-w-[1680px] overflow-hidden">
        {FLOATING_WORKSPACE_BADGES.map((badge, index) => (
          <FloatingBadgePill key={badge.id} badge={badge} index={index} />
        ))}
      </div>

      {/* Center Headline & CTAs */}
      <div className="relative z-20 mx-auto flex w-full max-w-[860px] flex-col items-center gap-3 px-6 text-center">
        <div className="flex flex-col items-center text-center text-balance gap-2 md:gap-1">
          <h2 className="font-heading font-medium text-h2 text-primary">
            Tim terbaik tidak sekadar mencatat rapat
          </h2>
          <span className="font-heading font-medium text-h2 text-primary">
            Mereka mengeksekusi setiap keputusannya.
          </span>
        </div>

        <p className="font-body text-base md:text-lg text-secondary text-balance max-w-[580px] mt-1">
          Transkripsi, ekstrak Action Items, dan distribusikan notulen ke seluruh
          aplikasi kerja tim dalam hitungan detik — bukan jam.
        </p>

        <div className="mt-4 flex w-full sm:w-auto flex-col sm:flex-row items-center gap-2.5">
          <Button
            href="/login?mode=signup"
            variant="primary"
            size="lg"
            className="w-full sm:w-72"
          >
            Mulai gratis sekarang
          </Button>
          <Button
            href="#faq-section"
            variant="secondary"
            size="lg"
            className="w-full sm:w-auto"
          >
            Bicarakan dengan tim kami
          </Button>
        </div>
      </div>
    </section>
  );
}
