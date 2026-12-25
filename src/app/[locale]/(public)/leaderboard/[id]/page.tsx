import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { getLeaderboard } from "@/server/leaderboard";
import { listPublicWinners } from "@/server/winners";

import { Leaderboard } from "./_components/leaderboard";

type Props = PageProps<"/[locale]/leaderboard/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getLeaderboard((await params).id)?.name };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const data = getLeaderboard(id);
  if (!data) notFound();

  return <Leaderboard {...data} winners={data.status === "finished" ? listPublicWinners(id) : []} />;
}
