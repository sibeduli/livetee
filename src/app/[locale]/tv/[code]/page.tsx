import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { getTvContent } from "@/server/tv";

import { DeviceGuard } from "./_components/device-guard";
import { Tv } from "./_components/tv";

export const metadata: Metadata = { robots: { index: false } };

export default async function Page({ params }: PageProps<"/[locale]/tv/[code]">) {
  const content = getTvContent((await params).code);
  if (!content) notFound();

  return (
    <DeviceGuard tournamentId={content.leaderboard?.id ?? null}>
      <Tv initial={content} />
    </DeviceGuard>
  );
}
