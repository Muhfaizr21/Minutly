"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { MinutlyLogo } from "@/components/ui/MinutlyLogo";

interface SpaceStatusViewProps {
  readonly eyebrow?: string;
  readonly code: string;
  readonly description: string;
  readonly autoRedirectSeconds?: number;
  readonly primaryHref?: string;
  readonly primaryLabel?: string;
  readonly onRetry?: () => void;
  readonly retryLabel?: string;
}

const STARS = [
  { top: "8%", left: "12%", size: 2, opacity: 0.7 },
  { top: "14%", left: "28%", size: 1.5, opacity: 0.45 },
  { top: "11%", left: "48%", size: 2, opacity: 0.6 },
  { top: "18%", left: "72%", size: 1.5, opacity: 0.5 },
  { top: "9%", left: "86%", size: 2.5, opacity: 0.8 },
  { top: "27%", left: "18%", size: 1.5, opacity: 0.4 },
  { top: "32%", left: "64%", size: 2, opacity: 0.65 },
  { top: "24%", left: "91%", size: 1.5, opacity: 0.5 },
  { top: "45%", left: "8%", size: 2, opacity: 0.55 },
  { top: "52%", left: "34%", size: 1.5, opacity: 0.35 },
  { top: "48%", left: "82%", size: 2, opacity: 0.6 },
  { top: "63%", left: "22%", size: 2, opacity: 0.5 },
  { top: "68%", left: "58%", size: 1.5, opacity: 0.4 },
  { top: "72%", left: "90%", size: 2, opacity: 0.55 },
] as const;

export function SpaceStatusView({
  eyebrow = "Oops!",
  code,
  description,
  autoRedirectSeconds,
  primaryHref = "/",
  primaryLabel = "Kembali ke Beranda",
  onRetry,
  retryLabel = "Coba Lagi",
}: SpaceStatusViewProps) {
  const router = useRouter();
  const [secondsLeft, setSecondsLeft] = useState<number>(
    autoRedirectSeconds ?? 0,
  );

  useEffect(() => {
    if (!autoRedirectSeconds || autoRedirectSeconds <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          router.push(primaryHref);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [autoRedirectSeconds, primaryHref, router]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#020307] text-white flex flex-col justify-between select-none">
      {/* Starfield Background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {STARS.map((star, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-white"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
            }}
          />
        ))}
      </div>

      {/* Top Subtle Brand */}
      <header className="relative z-10 px-6 pt-6 sm:px-10">
        <Link href="/" className="inline-block opacity-85 hover:opacity-100 transition-opacity">
          <MinutlyLogo tone="inverse" size="sm" />
        </Link>
      </header>

      {/* Center Content: Floating Astronaut + Status Text */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col md:flex-row items-center justify-center gap-10 md:gap-16 px-6 pb-24">
        {/* Floating Astronaut SVG */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{
            opacity: 1,
            y: [0, -14, 0],
            rotate: [-4, 4, -4],
          }}
          transition={{
            opacity: { duration: 0.6 },
            y: { duration: 5.5, repeat: Infinity, ease: "easeInOut" },
            rotate: { duration: 7, repeat: Infinity, ease: "easeInOut" },
          }}
          className="flex items-center justify-center"
        >
          <svg
            width="150"
            height="150"
            viewBox="0 0 160 160"
            fill="none"
            aria-hidden="true"
            className="drop-shadow-[0_0_24px_rgba(125,211,252,0.22)]"
          >
            {/* Tether line */}
            <path
              d="M58 34 C44 18, 28 24, 18 12"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            {/* Backpack */}
            <rect
              x="54"
              y="56"
              width="48"
              height="46"
              rx="12"
              fill="#CBD5E1"
            />
            {/* Left & Right Arms */}
            <rect
              x="34"
              y="62"
              width="24"
              height="14"
              rx="7"
              transform="rotate(-24 34 62)"
              fill="#F8FAFC"
            />
            <rect
              x="98"
              y="52"
              width="24"
              height="14"
              rx="7"
              transform="rotate(20 98 52)"
              fill="#F8FAFC"
            />
            {/* Torso */}
            <rect
              x="60"
              y="58"
              width="38"
              height="44"
              rx="14"
              fill="#FFFFFF"
            />
            {/* Chest Control Module */}
            <rect
              x="69"
              y="68"
              width="20"
              height="13"
              rx="4"
              fill="#E2E8F0"
            />
            <circle cx="74" cy="74.5" r="2" fill="#F26522" />
            <circle cx="80" cy="74.5" r="2" fill="#38BDF8" />
            {/* Legs */}
            <rect
              x="61"
              y="96"
              width="14"
              height="28"
              rx="7"
              transform="rotate(14 61 96)"
              fill="#F8FAFC"
            />
            <rect
              x="82"
              y="98"
              width="14"
              height="28"
              rx="7"
              transform="rotate(-10 82 98)"
              fill="#F1F5F9"
            />
            {/* Helmet */}
            <circle cx="79" cy="43" r="22" fill="#FFFFFF" />
            <rect
              x="65"
              y="32"
              width="28"
              height="20"
              rx="10"
              fill="#0F172A"
            />
            {/* Visor Glare */}
            <path
              d="M71 37 C75 35, 83 35, 87 38"
              stroke="#38BDF8"
              strokeOpacity="0.65"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="84" cy="43" r="2.2" fill="#FDE68A" />
          </svg>
        </motion.div>

        {/* Status Copy Block */}
        <div className="max-w-md text-center md:text-left">
          <p className="text-3xl sm:text-4xl font-semibold tracking-tight text-white/95">
            {eyebrow}
          </p>
          <h1 className="mt-1 text-[96px] sm:text-[132px] font-bold leading-none tracking-tight text-white">
            {code}
          </h1>
          <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-white/75">
            {description}
            {autoRedirectSeconds ? (
              <span className="block mt-1 font-medium text-sky-200/90">
                Mengalihkan ke beranda dalam{" "}
                <span className="font-bold tabular-nums text-white">
                  {secondsLeft}
                </span>{" "}
                detik.
              </span>
            ) : null}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <Link
              href={primaryHref}
              className="inline-flex items-center justify-center rounded-full border border-white/80 px-7 py-2.5 text-sm font-medium text-white hover:bg-white hover:text-[#020307] transition-all"
            >
              {primaryLabel}
            </Link>

            {onRetry ? (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 py-2.5 text-sm font-medium text-white hover:bg-white/20 transition-all cursor-pointer"
              >
                {retryLabel}
              </button>
            ) : (
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-full border border-white/25 px-6 py-2.5 text-sm font-medium text-white/80 hover:border-white/60 hover:text-white transition-all"
              >
                Buka Workspace
              </Link>
            )}
          </div>
        </div>
      </main>

      {/* Glowing Earth Horizon Curve at Bottom */}
      <div
        className="pointer-events-none absolute -bottom-[42vw] sm:-bottom-[46vw] left-1/2 -translate-x-1/2 w-[170vw] h-[54vw] rounded-[100%] border-t-2 border-sky-300/60 bg-gradient-to-b from-sky-400/35 via-blue-700/20 to-[#020307] shadow-[0_-25px_90px_rgba(56,189,248,0.45)]"
        aria-hidden="true"
      />
    </div>
  );
}
