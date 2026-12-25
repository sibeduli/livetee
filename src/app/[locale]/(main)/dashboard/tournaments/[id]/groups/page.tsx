import { notFound } from "next/navigation";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getGroups } from "@/server/groups";
import { requirePageAccess } from "@/server/session";

import { Groups } from "./_components/groups";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Groups");
  return { title: t("title") };
}

export default async function Page({ params, searchParams }: PageProps<"/[locale]/dashboard/tournaments/[id]/groups">) {
  await requirePageAccess("tournaments");
  const [{ id }, { round }] = await Promise.all([params, searchParams]);
  const data = getGroups(id, typeof round === "string" ? round : undefined);
  if (!data) notFound();

  return <Groups key={data.roundId} {...data} />;
}
