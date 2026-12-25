import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { getSession } from "@/server/session";

import { AuthShell } from "../_components/auth-shell";
import { ChangePasswordForm } from "./_components/change-password-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ChangePassword");
  return { title: t("title") };
}

export default async function Page() {
  const [session, locale, t] = await Promise.all([getSession(), getLocale(), getTranslations("ChangePassword")]);
  if (!session?.user.mustChangePassword) redirect({ href: "/dashboard", locale });

  return (
    <AuthShell title={t("title")} description={t("description")}>
      <ChangePasswordForm />
    </AuthShell>
  );
}
