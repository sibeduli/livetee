import { notFound } from "next/navigation";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getScoreRound } from "@/server/score-entry";
import { requirePageAccess } from "@/server/session";

import { Flights } from "./_components/flights";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Scores");
  return { title: t("title") };
}

export default async function Page({ params, searchParams }: PageProps<"/[locale]/dashboard/scores/[id]">) {
  await requirePageAccess("scores");
  const [{ id }, { round }] = await Promise.all([params, searchParams]);
  const data = await getScoreRound(id, typeof round === "string" ? round : undefined);
  if (!data) notFound();

  return <Flights key={data.roundId} {...data} />;
}
