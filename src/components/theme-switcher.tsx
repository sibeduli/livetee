"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";

import { OptionMenu } from "@/components/option-menu";
import { THEME_MODE_ICONS, useThemeMode } from "@/hooks/use-theme-mode";
import { THEME_MODE_VALUES } from "@/lib/preferences/theme";

export function ThemeSwitcher() {
  const t = useTranslations("Theme");
  const { themeMode, setPreference } = useThemeMode();

  return (
    <OptionMenu
      label={t("label")}
      icon={
        <>
          <Monitor className="hidden [html[data-theme-mode=system]_&]:block" />
          <Moon className="hidden dark:block [html[data-theme-mode=system]_&]:hidden" />
          <Sun className="block dark:hidden [html[data-theme-mode=system]_&]:hidden" />
        </>
      }
      value={themeMode}
      options={THEME_MODE_VALUES.map((mode) => {
        const Icon = THEME_MODE_ICONS[mode];
        return { value: mode, label: t(mode), icon: <Icon /> };
      })}
      onSelect={(mode) => setPreference("theme_mode", mode)}
    />
  );
}
