import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { requirePageAccess } from "@/server/session";
import { listTournaments } from "@/server/tournaments";

import { Tournaments } from "./_components/tournaments";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Tournaments");
  return { title: t("title") };
}

export default async function Page() {
  await requirePageAccess("tournaments");
  return <Tournaments tournaments={listTournaments()} />;
}
