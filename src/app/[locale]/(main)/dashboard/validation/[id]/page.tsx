import { notFound } from "next/navigation";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { requirePageAccess } from "@/server/session";
import { getValidationRound } from "@/server/validation";

import { Cards } from "./_components/cards";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ScoreCheck");
  return { title: t("title") };
}

export default async function Page({ params, searchParams }: PageProps<"/[locale]/dashboard/validation/[id]">) {
  await requirePageAccess("validation");
  const [{ id }, { round }] = await Promise.all([params, searchParams]);
  const data = getValidationRound(id, typeof round === "string" ? round : undefined);
  if (!data) notFound();

  return <Cards key={data.roundId} {...data} />;
}
