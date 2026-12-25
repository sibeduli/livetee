import { notFound } from "next/navigation";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getScoreSheet } from "@/server/score-entry";
import { requirePageAccess } from "@/server/session";

import { ScoreSheet } from "./_components/score-sheet";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Scores");
  return { title: t("title") };
}

export default async function Page({ params }: PageProps<"/[locale]/dashboard/scores/[id]/[groupId]">) {
  await requirePageAccess("scores");
  const { id, groupId } = await params;
  const data = getScoreSheet(id, groupId);
  if (!data) notFound();

  return <ScoreSheet {...data} />;
}
