"use client";

import React from "react";
import { SpaceStatusView } from "@/components/ui/SpaceStatusView";

export default function ErrorPage({
  reset,
}: {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}) {
  return (
    <SpaceStatusView
      eyebrow="Gangguan!"
      code="500"
      description="Terjadi kesalahan tak terduga saat memuat halaman ini. Silakan coba muat ulang atau kembali ke beranda."
      primaryHref="/"
      primaryLabel="Kembali ke Beranda"
      onRetry={reset}
      retryLabel="Muat Ulang"
    />
  );
}
