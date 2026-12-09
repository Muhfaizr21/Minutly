"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { FOOTER_COLUMNS, SCENIC_ASSETS } from "@/lib/landing-data";
import { MinutlyLogo } from "@/components/ui/MinutlyLogo";
import { MinutlyMascot } from "@/components/ui/MinutlyMascot";

function SocialLinks({ inverse = false }: { readonly inverse?: boolean }) {
  const linkClass = inverse
    ? "text-inverse/65 hover:text-inverse transition-colors p-1.5 -m-1.5"
    : "text-secondary hover:text-primary transition-colors p-1.5 -m-1.5";

  return (
    <div className="flex items-center gap-3.5">
      <a href="#footer" aria-label="X / Twitter" className={linkClass}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </a>
      <a href="#footer" aria-label="LinkedIn" className={linkClass}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      </a>
      <a href="#footer" aria-label="GitHub" className={linkClass}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
        </svg>
      </a>
    </div>
  );
}

function FooterContentBlock({ inverse }: { readonly inverse: boolean }) {
  const badgeClass = inverse
    ? "inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 bg-gradient-to-b from-white/16 to-white/6 ring-1 ring-inset ring-white/25 text-inverse/90 backdrop-blur-md font-body text-[10px] leading-none font-bold tracking-[0.06em] uppercase"
    : "inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 bg-ink-100 ring-1 ring-inset ring-ink-900/10 text-ink-700 font-body text-[10px] leading-none font-bold tracking-[0.06em] uppercase";

  return (
    <div
      className={`flex flex-col md:flex-row md:justify-between gap-8 md:gap-12 ${
        inverse ? "" : "rounded-xl bg-page p-5 shadow-border-default"
      }`}
    >
      {/* Brand Mission Column */}
      <div className="flex flex-col gap-3.5 max-w-[420px]">
        <a href="#hero-section" aria-label="Minutly home">
          <MinutlyLogo tone={inverse ? "inverse" : "primary"} size="lg" />
        </a>

        <p
          className={`font-body text-sm leading-relaxed ${
            inverse ? "text-inverse/75" : "text-secondary"
          }`}
        >
          Sistem AI Pembuat Notulen Rapat & Action Items berbasis n8n. Rekam
          percakapan, ekstrak keputusan & PIC, sinkronkan ke aplikasi kerja, dan
          pantau eksekusi tim — dari awal hingga tuntas.
        </p>

        <SocialLinks inverse={inverse} />

        <p
          className={`mt-2 text-xs ${
            inverse ? "text-inverse/60" : "text-muted"
          }`}
        >
          © 2026 Minutly. Seluruh hak cipta dilindungi.
        </p>
      </div>

      {/* Navigation Columns */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 md:gap-14">
        {FOOTER_COLUMNS.map((col) => (
          <div key={col.id} className="flex flex-col gap-2.5">
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                inverse ? "text-inverse/60" : "text-muted"
              }`}
            >
              {col.title}
            </span>
            <ul className="flex flex-col gap-2">
              {col.links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className={`inline-flex items-center gap-2 text-sm font-semibold transition-colors ${
                      inverse
                        ? "text-inverse/85 hover:text-white"
                        : "text-secondary hover:text-primary"
                    }`}
                  >
                    <span>{link.label}</span>
                    {link.badge ? (
                      <span className={badgeClass}>{link.badge}</span>
                    ) : null}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Footer() {
  const scenicRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: scenicRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [-80, 80]);

  return (
    <footer id="footer" className="pt-0 w-full bg-foundation">
      <div
        ref={scenicRef}
        className="relative flex flex-col overflow-hidden md:min-h-screen w-full mx-auto"
      >
        {/* Mobile Card + Blurred Scenic Header */}
        <div className="relative overflow-hidden md:hidden px-4 pt-5 pb-16 z-20">
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to bottom, black 75%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, black 75%, transparent 100%)",
            }}
            aria-hidden="true"
          >
            <div
              className="absolute inset-0 -top-[20%] h-[140%] w-full blur-xl"
              style={{
                backgroundImage: `url(${SCENIC_ASSETS.footerScenicBlur})`,
                backgroundSize: "cover",
                backgroundPosition: "center bottom",
              }}
            />
          </div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto">
            <FooterContentBlock inverse={false} />
          </div>
        </div>

        {/* Full-Bleed Scenic Landscape Art Layer */}
        <div className="z-10 -mt-36 h-[65dvh] md:absolute md:inset-0 md:mt-0 md:h-auto md:z-0 overflow-hidden relative bg-[#190922]">
          <div
            className="absolute inset-0"
            style={{
              maskImage: "linear-gradient(to bottom, transparent 0%, black 14%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 14%)",
            }}
          >
            <motion.div
              style={{ y: parallaxY }}
              className="absolute inset-x-0 -top-20 -bottom-20"
            >
              <img
                src={SCENIC_ASSETS.footerScenic}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover object-bottom"
              />
            </motion.div>

            <div
              className="absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-ink-900/85 via-ink-900/45 to-transparent"
              aria-hidden="true"
            />
          </div>

          {/* Animated Minutly Mascot sitting on the sunlit park bench */}
          <div className="pointer-events-auto absolute left-1/2 -translate-x-1/2 bottom-[14%] md:bottom-[13%] z-20">
            <MinutlyMascot
              pose="bench"
              className="h-28 w-28 sm:h-36 sm:w-36 md:h-40 md:w-40"
            />
          </div>
        </div>

        {/* Desktop Inverse Overlay Footer Links (with clean top clearance below fixed navbar) */}
        <div className="hidden md:flex w-full max-w-[1320px] mx-auto px-8 lg:px-12 pt-28 lg:pt-32 relative z-20 flex-col justify-between">
          <FooterContentBlock inverse />
        </div>
      </div>
    </footer>
  );
}
