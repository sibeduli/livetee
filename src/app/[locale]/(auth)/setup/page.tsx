import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { hasUsers } from "@/server/first-admin";
import { getSession } from "@/server/session";

import { AuthShell } from "../_components/auth-shell";
import { SetupForm } from "./_components/setup-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Setup");
  return { title: t("title") };
}

export default async function Page() {
  await getSession();
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Setup")]);
  if (hasUsers()) redirect({ href: "/login", locale });

  return (
    <AuthShell title={t("title")} description={t("description")}>
      <SetupForm />
    </AuthShell>
  );
}
