"use client";

import type { ReactNode } from "react";

import { useTranslations } from "next-intl";

import { LanguageSwitcher } from "@/components/language-switcher";
import { SiteLogo, useSiteSettings } from "@/components/site-settings";
import { TextSizeSwitcher } from "@/components/text-size-switcher";
import { ThemeSwitcher } from "@/components/theme-switcher";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const t = useTranslations("Login");
  const { siteName, courseName } = useSiteSettings();

  return (
    <main className="flex flex-1">
      <div className="bg-primary text-primary-foreground hidden flex-col items-center justify-center gap-6 p-12 text-center lg:flex lg:w-1/3">
        <span className="bg-background text-foreground rounded-xl p-4">
          <SiteLogo size="large" />
        </span>
        <div className="space-y-2">
          <p className="text-4xl font-light">{t("welcome")}</p>
          <p className="text-xl">{siteName}</p>
          {courseName && <p>{courseName}</p>}
        </div>
      </div>
      <div className="flex w-full flex-col p-4 lg:w-2/3">
        <div className="flex justify-end gap-2">
          <TextSizeSwitcher />
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 py-8">
          <div className="space-y-2 text-center">
            <div className="mb-6 flex flex-col items-center gap-2 lg:hidden">
              <SiteLogo size="large" />
              <p className="font-semibold wrap-anywhere">{siteName}</p>
              {courseName && <p className="text-muted-foreground wrap-anywhere">{courseName}</p>}
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
      </div>
    </main>
  );
}
