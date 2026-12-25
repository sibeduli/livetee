import { notFound } from "next/navigation";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { requirePageAccess } from "@/server/session";
import { getValidationCard } from "@/server/validation";

import { ScoreCard } from "./_components/score-card";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ScoreCheck");
  return { title: t("title") };
}

export default async function Page({
  params,
  searchParams,
}: PageProps<"/[locale]/dashboard/validation/[id]/cards/[unitId]">) {
  await requirePageAccess("validation");
  const [{ id, unitId }, { round }] = await Promise.all([params, searchParams]);
  const data = typeof round === "string" ? getValidationCard(id, round, unitId) : null;
  if (!data) notFound();

  return <ScoreCard {...data} />;
}
