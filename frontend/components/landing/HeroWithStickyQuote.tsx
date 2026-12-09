"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Play } from "lucide-react";
import {
  HERO_COPY,
  SCENIC_ASSETS,
  STICKY_HERO_QUOTE,
  TRUSTED_TEAMS,
} from "@/lib/landing-data";
import { Button } from "@/components/ui/Button";
import { MinutlyMascot } from "@/components/ui/MinutlyMascot";
import { AnimatedWords } from "@/components/ui/Typography";
import { HeroStage } from "@/components/landing/HeroStage";

interface HeroWithStickyQuoteProps {
  readonly onOpenTrailer: () => void;
}

function TrustedLogoMarquee() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const scrollShift = useTransform(scrollYProgress, [0, 1], [-120, 0]);

  const doubled = [...TRUSTED_TEAMS, ...TRUSTED_TEAMS];

  return (
    <section className="w-full flex flex-col mx-auto overflow-hidden items-center gap-5 pt-8 pb-7 bg-brand-surface">
      <h4 className="font-heading font-medium text-h4 text-primary text-center px-4">
        {HERO_COPY.trustedHeadline}
      </h4>

      <div
        ref={containerRef}
        className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
      >
        <motion.div style={{ x: scrollShift }} className="w-max">
          <div className="flex w-max items-center gap-10 md:gap-16 animate-scroll-left pr-10 md:pr-16">
            {doubled.map((team, idx) => (
              <div
                key={`${team.id}-${idx}`}
                className="flex shrink-0 items-center gap-2.5 opacity-75 hover:opacity-100 transition-opacity select-none"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-200/80 font-heading text-sm font-medium text-ink-800">
                  {team.name.slice(0, 1)}
                </span>
                <div className="flex flex-col">
                  <span className="font-heading text-lg md:text-xl font-medium tracking-tight text-ink-800 leading-none">
                    {team.name}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-500 mt-0.5">
                    {team.tagline}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function HeroWithStickyQuote({
  onOpenTrailer,
}: HeroWithStickyQuoteProps) {
  const heroBgRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress: heroParallaxScroll } = useScroll({
    target: heroBgRef,
    offset: ["start start", "end start"],
  });

  const heroParallaxY = useTransform(heroParallaxScroll, [0, 1], [0, 120]);

  return (
    <div className="relative w-full max-w-full overflow-x-clip">
      {/* Full-Screen Edge-to-Edge Foreground Hero Section */}
      <section
        id="hero-section"
        data-nav-hero
        className="w-full bg-brand-surface shadow-border-strong"
      >
        <div className="relative flex flex-col items-center justify-center overflow-hidden min-h-screen w-full pt-24 pb-12 md:pt-28 md:pb-16">
          {/* Original Minutly Cosmic Twilight Background + Subtle Breathing & Parallax */}
          <motion.div
            ref={heroBgRef}
            style={{ y: heroParallaxY }}
            className="absolute inset-0 z-0 overflow-hidden bg-[#190922]"
          >
            <motion.img
              src={SCENIC_ASSETS.heroPoster}
              alt=""
              fetchPriority="high"
              decoding="async"
              animate={{ scale: [1.02, 1.06, 1.02] }}
              transition={{
                duration: 18,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute inset-0 h-full w-full object-cover object-bottom"
            />
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.35, 0.7, 0.35], scale: [0.96, 1.08, 0.96] }}
              transition={{
                duration: 5.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute right-[12%] bottom-[16%] h-64 w-64 rounded-full bg-gradient-to-tr from-[#FF9147]/25 via-[#EE5968]/20 to-[#B26BF5]/30 blur-3xl"
            />
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-[#190922]/85 via-[#190922]/35 to-transparent"
              aria-hidden="true"
            />
          </motion.div>

          {/* Animated Minutly AI Mascot on the Cloud Bank */}
          <div className="pointer-events-auto absolute right-[4%] sm:right-[8%] lg:right-[11%] xl:right-[14%] bottom-[3%] md:bottom-[6%] z-30">
            <MinutlyMascot
              pose="hero"
              className="h-32 w-32 sm:h-40 sm:w-40 md:h-48 md:w-48 lg:h-56 lg:w-56"
            />
          </div>

          {/* Hero Foreground Copy & 3D Interactive Composer */}
          <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-col items-center px-4 sm:px-8">
            <div className="flex w-full max-w-[900px] flex-col items-center text-center gap-4">
              <AnimatedWords
                as="h1"
                text={HERO_COPY.headline}
                startIndex={0}
                className="font-heading text-inverse font-medium text-h1 text-balance drop-shadow-[0_2px_16px_rgba(0,0,0,0.22)]"
              />

              <div className="max-w-[680px]">
                <AnimatedWords
                  as="p"
                  text={HERO_COPY.subtitle}
                  startIndex={8}
                  duration={0.5}
                  stagger={0.02}
                  className="font-body text-inverse-muted text-base md:text-lg font-medium leading-relaxed"
                />
              </div>

              {/* Primary & Trailer Glass Buttons */}
              <div className="flex w-full sm:max-w-[448px] flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-2">
                <Button
                  href="/login?mode=signup"
                  variant="secondary"
                  size="lg"
                  className="w-full sm:flex-1"
                >
                  {HERO_COPY.primaryCta}
                </Button>
                <Button
                  variant="glass"
                  size="lg"
                  onClick={onOpenTrailer}
                  className="w-full sm:w-auto"
                >
                  <span>{HERO_COPY.secondaryCta}</span>
                  <Play size={14} className="fill-current" />
                </Button>
              </div>
            </div>

            {/* 3D Tilt Stage & Composer */}
            <HeroStage />
          </div>
        </div>

        {/* Trusted Logos Strip */}
        <TrustedLogoMarquee />
      </section>

      {/* Editorial Quote Section (always visible with smooth reveal, zero blank scroll gap) */}
      <section className="py-20 md:py-28 px-6 flex items-center justify-center bg-foundation">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
          className="flex max-w-[820px] flex-col items-center justify-center text-center gap-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 shadow-border-subtle">
            <span className="h-2 w-2 rounded-full bg-[#EB6928]" />
            <span className="font-heading text-base font-medium text-ink-800">
              {STICKY_HERO_QUOTE.companyName}
            </span>
          </div>

          <blockquote className="font-heading font-medium text-2xl sm:text-3xl md:text-[38px] leading-[1.26] tracking-[-0.015em] text-primary flex flex-col gap-3">
            <p>{STICKY_HERO_QUOTE.block1}</p>
            <p>{STICKY_HERO_QUOTE.block2}</p>
          </blockquote>

          <footer className="flex flex-col items-center gap-1 mt-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF9147] to-[#B26BF5] text-sm font-bold text-white shadow-border-default">
              {STICKY_HERO_QUOTE.authorInitials}
            </div>
            <span className="font-body text-base font-bold text-primary mt-1">
              {STICKY_HERO_QUOTE.authorName}
            </span>
            <span className="font-body text-sm text-secondary">
              {STICKY_HERO_QUOTE.authorRole}
            </span>
          </footer>
        </motion.div>
      </section>
    </div>
  );
}
