import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getRoleOptions } from "@/server/roles";
import { requirePageAccess } from "@/server/session";
import { listUsers } from "@/server/users";

import { Users } from "./_components/users";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Users");
  return { title: t("title") };
}

export default async function Page() {
  await requirePageAccess("users");
  const roleOptions = await getRoleOptions();
  const roleNames = new Map(roleOptions.map(({ value, label }) => [value, label]));
  const users = listUsers().map((user) => ({ ...user, roleName: roleNames.get(user.role) ?? user.role }));

  return <Users users={users} roleOptions={roleOptions} />;
}
