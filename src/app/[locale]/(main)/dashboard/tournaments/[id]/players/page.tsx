import { notFound } from "next/navigation";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getPlayers } from "@/server/players";
import { requirePageAccess } from "@/server/session";

import { Players } from "./_components/players";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Players");
  return { title: t("title") };
}

export default async function Page({ params }: PageProps<"/[locale]/dashboard/tournaments/[id]/players">) {
  await requirePageAccess("tournaments");
  const data = getPlayers((await params).id);
  if (!data) notFound();

  return <Players {...data} />;
}
