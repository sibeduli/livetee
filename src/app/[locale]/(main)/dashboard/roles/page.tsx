import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { listRoles } from "@/server/roles";
import { requirePageAccess } from "@/server/session";

import { Roles } from "./_components/roles";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Roles");
  return { title: t("title") };
}

export default async function Page() {
  await requirePageAccess("roles");
  return <Roles roles={await listRoles()} />;
}
