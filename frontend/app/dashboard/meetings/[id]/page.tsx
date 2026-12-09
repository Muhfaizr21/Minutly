import React, { Suspense } from "react";
import { MeetingDetailClient } from "@/components/user/pages/MeetingDetailClient";

async function MeetingDetailLoader({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MeetingDetailClient meetingId={id} />;
}

export default function UserMeetingDetailPage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-gray-200/70 bg-white p-8 text-xs text-gray-500">
          Memuat detail rapat...
        </div>
      }
    >
      <MeetingDetailLoader params={params} />
    </Suspense>
  );
}
