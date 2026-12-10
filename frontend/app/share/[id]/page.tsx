import React, { Suspense } from "react";
import { PublicShareClient } from "@/components/user/PublicShareClient";

async function ShareLoader({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PublicShareClient meetingId={id} />;
}

export default function PublicSharePage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] text-xs text-gray-500">
          Memuat halaman bagikan notulen...
        </div>
      }
    >
      <ShareLoader params={params} />
    </Suspense>
  );
}
