import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { NEW_TOURNAMENT } from "@/lib/tournament/schema";
import { getCourseDetails } from "@/server/course";
import { requirePageAccess } from "@/server/session";

import { TournamentForm } from "../_components/tournament-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Tournaments");
  return { title: t("add") };
}

export default async function Page() {
  await requirePageAccess("tournaments");
  const { timeZone } = await getCourseDetails();
  return <TournamentForm id={null} saved={NEW_TOURNAMENT} timeZone={timeZone} />;
}
