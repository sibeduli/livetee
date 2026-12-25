import { notFound } from "next/navigation";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getCourseDetails } from "@/server/course";
import { requirePageAccess } from "@/server/session";
import { getTournament } from "@/server/tournaments";

import { TournamentForm } from "../_components/tournament-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Tournaments");
  return { title: t("edit") };
}

export default async function Page({ params }: PageProps<"/[locale]/dashboard/tournaments/[id]">) {
  await requirePageAccess("tournaments");
  const { id } = await params;
  const saved = getTournament(id);
  if (!saved) notFound();

  const { timeZone } = await getCourseDetails();
  return <TournamentForm id={id} saved={saved} timeZone={timeZone} />;
}
