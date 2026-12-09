import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPageClient } from "@/components/auth/AuthPageClient";

export const metadata: Metadata = {
  title: "Masuk — Minutly",
  description:
    "Masuk atau buat akun workspace Minutly untuk mengelola notulen rapat dan Action Items otomatis.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen w-full bg-[#040406]" />}>
      <AuthPageClient />
    </Suspense>
  );
}
