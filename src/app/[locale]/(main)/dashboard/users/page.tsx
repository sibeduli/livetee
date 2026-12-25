import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { requirePageAccess } from "@/server/session";
import { listUsers } from "@/server/users";

import { Users } from "./_components/users";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Users");
  return { title: t("title") };
}

export default async function Page() {
  await requirePageAccess("users");
  return <Users users={listUsers()} />;
}
