import { notFound } from "next/navigation";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { requirePageAccess } from "@/server/session";
import { getWinners } from "@/server/winners";

import { Winners } from "./_components/winners";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Awards");
  return { title: t("title") };
}

export default async function Page({ params }: PageProps<"/[locale]/dashboard/validation/[id]/winners">) {
  await requirePageAccess("validation");
  const data = getWinners((await params).id);
  if (!data) notFound();

  return <Winners key={data.decision ? "confirmed" : "open"} {...data} />;
}
