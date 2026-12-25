"use client";

import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { LocaleFlag } from "@/components/locale-flag";
import { OptionMenu } from "@/components/option-menu";
import { useSwitchLocale } from "@/hooks/use-switch-locale";
import { routing } from "@/i18n/routing";

export function LanguageSwitcher() {
  const t = useTranslations("Language");

  return (
    <OptionMenu
      label={t("label")}
      icon={<Languages />}
      value={useLocale()}
      options={routing.locales.map((locale) => ({
        value: locale,
        label: t(locale),
        icon: <LocaleFlag locale={locale} />,
        lang: locale,
      }))}
      onSelect={useSwitchLocale()}
    />
  );
}
