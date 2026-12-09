import React from "react";
import Link from "next/link";
import type { AuthMode, AuthStepItem } from "@/types/auth";
import { MinutlyLogo } from "@/components/ui/MinutlyLogo";

interface AuthLeftShowcaseProps {
  readonly mode: AuthMode;
  readonly activeStep?: number;
}

const SIGNUP_STEPS: readonly AuthStepItem[] = [
  { stepNumber: 1, label: "Daftar akun Minutly" },
  { stepNumber: 2, label: "Atur workspace tim Anda" },
  { stepNumber: 3, label: "Hubungkan integrasi n8n" },
];

const LOGIN_STEPS: readonly AuthStepItem[] = [
  { stepNumber: 1, label: "Masuk ke akun Minutly" },
  { stepNumber: 2, label: "Pilih workspace aktif" },
  { stepNumber: 3, label: "Kelola notulen & Action Items" },
];

export function AuthLeftShowcase({
  mode,
  activeStep = 1,
}: AuthLeftShowcaseProps) {
  const steps = mode === "signup" ? SIGNUP_STEPS : LOGIN_STEPS;
  const heading =
    mode === "signup" ? "Mulai Bersama Kami" : "Selamat Datang Kembali";
  const subtitle =
    mode === "signup"
      ? "Selesaikan langkah mudah berikut untuk membuat akun workspace Anda."
      : "Masuk untuk mengakses notulen rapat, To-Do, dan workflow n8n Anda.";

  return (
    <aside className="relative hidden lg:flex flex-col items-center justify-end overflow-hidden rounded-[28px] bg-[#07060B] pb-16 px-10 border border-white/[0.06]">
      {/* Top Radial Purple Glow matching 1:1 reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[540px] w-[135%] -translate-x-1/2 rounded-[100%] opacity-95 blur-[64px]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 22%, #E9D5FF 0%, #A855F7 28%, #6B21A8 56%, #1E0B36 80%, transparent 100%)",
        }}
      />

      {/* Subtle Bottom Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#050507] via-[#050507]/75 to-transparent"
      />

      {/* Center-Bottom Content */}
      <div className="relative z-10 flex w-full max-w-[360px] flex-col items-center text-center">
        <Link href="/" className="mb-5 transition-opacity hover:opacity-90">
          <MinutlyLogo tone="inverse" size="md" />
        </Link>

        <h1 className="font-heading text-[30px] font-medium tracking-[-0.02em] text-white leading-tight">
          {heading}
        </h1>
        <p className="mt-2 font-body text-sm text-white/60 leading-relaxed max-w-[300px]">
          {subtitle}
        </p>

        {/* 3 Stepper Cards */}
        <ol className="mt-8 flex w-full flex-col gap-3">
          {steps.map((step) => {
            const isActive = step.stepNumber === activeStep;
            return (
              <li
                key={step.stepNumber}
                className={`flex items-center gap-3.5 rounded-xl px-4 py-3.5 text-left transition-all ${
                  isActive
                    ? "bg-white text-[#0D0D10] shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
                    : "bg-white/[0.07] text-white/55 border border-white/[0.07]"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isActive
                      ? "bg-[#111115] text-white"
                      : "bg-white/15 text-white/65"
                  }`}
                >
                  {step.stepNumber}
                </span>
                <span className="text-sm font-semibold">{step.label}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </aside>
  );
}
