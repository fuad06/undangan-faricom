import React, { Suspense } from "react";
import { connection } from "next/server";
import { getWeddingInvitationData } from "@/db/queries";
import { WeddingInvitationClient } from "@/components/WeddingInvitationClient";

async function InvitationContent({
  searchParams,
}: {
  searchParams: Promise<{ to?: string | string[] }>;
}) {
  await connection();
  const resolvedParams = await searchParams;
  const rawTo = resolvedParams.to;
  const guestNameFromUrl = Array.isArray(rawTo)
    ? rawTo[0] ?? ""
    : rawTo ?? "";

  const data = await getWeddingInvitationData();

  return (
    <WeddingInvitationClient
      settings={data.settings}
      events={data.events}
      itinerary={data.itinerary}
      gallery={data.gallery}
      gifts={data.gifts}
      initialWishes={data.initialWishes}
      totalWishes={data.totalWishes}
      guestNameFromUrl={guestNameFromUrl}
    />
  );
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F3] px-4 text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C2B298] border-t-[#3B4430]" />
          <p className="font-serif-editorial mt-4 text-lg text-[#3B4430]">
            Menyiapkan Undangan Digital...
          </p>
        </div>
      }
    >
      <InvitationContent searchParams={searchParams} />
    </Suspense>
  );
}
