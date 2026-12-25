import { Trophy } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Link, redirect } from "@/i18n/navigation";
import { hasUsers } from "@/server/first-admin";
import { getSession } from "@/server/session";

import { AuthShell } from "../_components/auth-shell";
import { LoginForm } from "./_components/login-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Login");
  return { title: t("title") };
}

export default async function Page() {
  const [session, locale, t] = await Promise.all([getSession(), getLocale(), getTranslations("Login")]);
  if (session) redirect({ href: "/dashboard", locale });
  if (!hasUsers()) redirect({ href: "/setup", locale });

  return (
    <AuthShell title={t("title")} description={t("description")}>
      <LoginForm />
      <Button asChild variant="ghost">
        <Link href="/leaderboard">
          <Trophy data-icon="inline-start" />
          {t("leaderboard")}
        </Link>
      </Button>
    </AuthShell>
  );
}
