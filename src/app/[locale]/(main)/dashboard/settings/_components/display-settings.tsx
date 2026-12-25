"use client";

import { useLocale, useTranslations } from "next-intl";

import { LocaleFlag } from "@/components/locale-flag";
import { SelectInput } from "@/components/select-input";
import { useSiteSettings } from "@/components/site-settings";
import { FieldGroup } from "@/components/ui/field";
import { useSwitchLocale } from "@/hooks/use-switch-locale";
import { useTextSize } from "@/hooks/use-text-size";
import { THEME_MODE_ICONS, useThemeMode } from "@/hooks/use-theme-mode";
import { routing } from "@/i18n/routing";
import { TEXT_SIZE_VALUES } from "@/lib/preferences/text-size";
import { THEME_MODE_VALUES } from "@/lib/preferences/theme";

export function DisplaySettings() {
  const { allowPersonalDisplay } = useSiteSettings();
  const t = useTranslations("Settings");
  const tLanguage = useTranslations("Language");
  const tTheme = useTranslations("Theme");
  const tTextSize = useTranslations("TextSize");
  const switchLocale = useSwitchLocale();
  const { themeMode, setThemeMode } = useThemeMode();
  const { textSize, setTextSize } = useTextSize();

  return (
    <FieldGroup>
      <SelectInput
        id="language"
        label={t("language")}
        description={t("languageHelp")}
        value={useLocale()}
        options={routing.locales.map((locale) => ({
          value: locale,
          label: tLanguage(locale),
          icon: <LocaleFlag locale={locale} />,
        }))}
        onChange={switchLocale}
      />
      {allowPersonalDisplay && (
        <>
          <SelectInput
            id="theme-mode"
            label={tTheme("label")}
            description={t("themeHelp")}
            value={themeMode}
            options={THEME_MODE_VALUES.map((mode) => {
              const Icon = THEME_MODE_ICONS[mode];
              return { value: mode, label: tTheme(mode), icon: <Icon /> };
            })}
            onChange={setThemeMode}
          />
          <SelectInput
            id="text-size"
            label={tTextSize("label")}
            description={t("textSizeHelp")}
            value={textSize}
            options={TEXT_SIZE_VALUES.map((size) => ({ value: size, label: tTextSize(size) }))}
            onChange={setTextSize}
          />
        </>
      )}
    </FieldGroup>
  );
}
