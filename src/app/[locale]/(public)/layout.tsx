import type { ReactNode } from "react";

import { getTranslations } from "next-intl/server";

import { LanguageSwitcher } from "@/components/language-switcher";
import { SiteFooter } from "@/components/site-footer";
import { PublicBrand } from "@/components/site-settings";
import { TextSizeSwitcher } from "@/components/text-size-switcher";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getAppearance } from "@/server/appearance";
import { getSession } from "@/server/session";

export default async function Layout({ children }: { children: ReactNode }) {
  const [{ footerText, footerLinks }, session, t] = await Promise.all([
    getAppearance(),
    getSession(),
    getTranslations("Leaderboard"),
  ]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b p-3 md:px-6">
        <Link
          href="/leaderboard"
          className="focus-visible:ring-ring min-h-11 min-w-11 rounded-sm outline-none focus-visible:ring-2"
        >
          <PublicBrand />
        </Link>
        <div className="flex flex-wrap gap-2">
          <TextSizeSwitcher />
          <LanguageSwitcher />
          <ThemeSwitcher />
          <Button asChild variant="outline">
            <Link prefetch={false} href={session ? "/dashboard" : "/login"}>
              {t(session ? "toDashboard" : "signIn")}
            </Link>
          </Button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 p-4 md:p-6">{children}</main>
      <SiteFooter footerText={footerText} footerLinks={footerLinks} />
    </div>
  );
}
