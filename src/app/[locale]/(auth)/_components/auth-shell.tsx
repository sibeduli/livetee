import type { ReactNode } from "react";

import { LandPlot } from "lucide-react";
import { useTranslations } from "next-intl";

import { LanguageSwitcher } from "@/components/language-switcher";
import { TextSizeSwitcher } from "@/components/text-size-switcher";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { APP_CONFIG } from "@/config/app-config";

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

  return (
    <main className="flex min-h-dvh">
      <div className="bg-primary text-primary-foreground hidden flex-col items-center justify-center gap-6 p-12 text-center lg:flex lg:w-1/3">
        <LandPlot aria-hidden className="size-12" />
        <div className="space-y-2">
          <p className="text-4xl font-light">{t("welcome")}</p>
          <p className="text-xl">{APP_CONFIG.name}</p>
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
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
      </div>
    </main>
  );
}
