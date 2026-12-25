import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { getPublicScorecard } from "@/server/leaderboard";

import { Scorecard } from "./_components/scorecard";

type Props = PageProps<"/[locale]/leaderboard/[id]/[unitId]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unitId } = await params;
  return { title: getPublicScorecard(id, unitId)?.name };
}

export default async function Page({ params }: Props) {
  const { id, unitId } = await params;
  const data = getPublicScorecard(id, unitId);
  if (!data) notFound();

  return <Scorecard {...data} />;
}
