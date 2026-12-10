"use client";

import React from "react";
import { SpaceStatusView } from "@/components/ui/SpaceStatusView";

export default function GlobalErrorPage({
  reset,
}: {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="bg-[#020307] text-white antialiased">
        <SpaceStatusView
          eyebrow="Gangguan Sistem"
          code="500"
          description="Aplikasi mengalami kendala teknis sementara. Tim Minutly sedang menanganinya."
          primaryHref="/"
          primaryLabel="Kembali ke Beranda"
          onRetry={reset}
          retryLabel="Muat Ulang"
        />
      </body>
    </html>
  );
}
