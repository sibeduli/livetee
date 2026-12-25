import { notFound } from "next/navigation";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { listPublicTournaments } from "@/server/leaderboard";
import { requirePageAccess } from "@/server/session";
import { getScreenControl } from "@/server/tv";

import { Control } from "./_components/control";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Screens");
  return { title: t("title") };
}

export default async function Page({ params }: PageProps<"/[locale]/dashboard/screens/[id]">) {
  await requirePageAccess("screens");
  const screen = getScreenControl((await params).id);
  if (!screen) notFound();

  const tournaments = listPublicTournaments().map(({ id, name }) => ({ id, name }));
  return <Control key={`${screen.code} ${screen.tournamentId}`} screen={screen} tournaments={tournaments} />;
}
