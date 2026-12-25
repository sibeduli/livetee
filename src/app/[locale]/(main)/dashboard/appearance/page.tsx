import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getAppearance } from "@/server/appearance";
import { requirePageAccess } from "@/server/session";

import { AppearanceForm } from "./_components/appearance-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Appearance");
  return { title: t("title") };
}

export default async function Page() {
  await requirePageAccess("appearance");
  return <AppearanceForm saved={await getAppearance()} />;
}
