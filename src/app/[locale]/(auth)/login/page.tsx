import { LandPlot } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

import { LanguageSwitcher } from "@/components/language-switcher";
import { APP_CONFIG } from "@/config/app-config";

import { LoginForm } from "./_components/login-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Login");
  return { title: t("title") };
}

export default function Page() {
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
      <div className="relative flex w-full items-center justify-center p-8 lg:w-2/3">
        <div className="absolute top-4 right-4">
          <LanguageSwitcher />
        </div>
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
            <p className="text-muted-foreground">{t("description")}</p>
          </div>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
