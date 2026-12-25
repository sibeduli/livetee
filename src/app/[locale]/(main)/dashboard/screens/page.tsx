import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { listPublicTournaments } from "@/server/leaderboard";
import { requirePageAccess } from "@/server/session";
import { listScreens } from "@/server/tv";

import { Screens } from "./_components/screens";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Screens");
  return { title: t("title") };
}

export default async function Page() {
  await requirePageAccess("screens");
  const tournaments = listPublicTournaments().map(({ id, name }) => ({ id, name }));
  return <Screens screens={listScreens()} tournaments={tournaments} />;
}
