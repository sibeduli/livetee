"use client";

import * as React from "react";

import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { LocaleFlag } from "@/components/locale-flag";
import { useSiteSettings } from "@/components/site-settings";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";
import { useUnsavedChanges } from "@/components/unsaved-changes";
import { accountPage, type PageId } from "@/config/navigation";
import { useNavigation } from "@/hooks/use-navigation";
import { useSwitchLocale } from "@/hooks/use-switch-locale";
import { THEME_MODE_ICONS, useThemeMode } from "@/hooks/use-theme-mode";
import { useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { THEME_MODE_VALUES } from "@/lib/preferences/theme";

const subscribe = () => () => undefined;
const getShortcut = () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘ K" : "Ctrl K");
const getServerShortcut = () => "Ctrl K";

export function SearchDialog({ viewablePages }: { viewablePages: readonly PageId[] }) {
  const shortcut = React.useSyncExternalStore(subscribe, getShortcut, getServerShortcut);
  const [open, setOpen] = React.useState(false);
  const t = useTranslations("Search");
  const tNavigation = useTranslations("Navigation");
  const tTheme = useTranslations("Theme");
  const tLanguage = useTranslations("Language");
  const activeLocale = useLocale();
  const switchLocale = useSwitchLocale();
  const { themeMode, setThemeMode } = useThemeMode();
  const navigation = useNavigation(viewablePages);
  const router = useRouter();
  const { allowPersonalDisplay } = useSiteSettings();
  const { guard } = useUnsavedChanges();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const run = (action: () => void) => {
    setOpen(false);
    action();
  };

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        variant="outline"
        aria-label={t("button")}
        aria-keyshortcuts="Control+K Meta+K"
        className="px-3 sm:px-4"
      >
        <Search />
        <span className="hidden sm:inline">{t("button")}</span>
        <Kbd className="hidden h-6 px-1.5 text-sm md:inline-flex">{shortcut}</Kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title={t("title")} description={t("description")}>
        <Command>
          <CommandInput placeholder={t("placeholder")} />
          <CommandList>
            <CommandEmpty>{t("empty")}</CommandEmpty>
            {navigation.map((group) => (
              <React.Fragment key={group.id}>
                <CommandGroup heading={group.label}>
                  {group.items.map((item) => (
                    <CommandItem
                      key={item.id}
                      value={item.title}
                      onSelect={() => run(() => guard(() => router.push(item.url)))}
                    >
                      <item.icon />
                      {item.title}
                    </CommandItem>
                  ))}
                </CommandGroup>
                <CommandSeparator />
              </React.Fragment>
            ))}
            <CommandGroup heading={tNavigation("account")}>
              <CommandItem
                value={tNavigation(accountPage.titleKey)}
                onSelect={() => run(() => guard(() => router.push(accountPage.url)))}
              >
                <accountPage.icon />
                {tNavigation(accountPage.titleKey)}
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            {allowPersonalDisplay && (
              <>
                <CommandGroup heading={tTheme("label")}>
                  {THEME_MODE_VALUES.map((mode) => {
                    const Icon = THEME_MODE_ICONS[mode];
                    return (
                      <CommandItem
                        key={mode}
                        value={tTheme(mode)}
                        keywords={[tTheme(`keywords.${mode}`)]}
                        data-checked={mode === themeMode}
                        onSelect={() => run(() => setThemeMode(mode))}
                      >
                        <Icon />
                        {tTheme(mode)}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}
            <CommandGroup heading={tLanguage("label")}>
              {routing.locales.map((locale) => (
                <CommandItem
                  key={locale}
                  value={tLanguage(locale)}
                  keywords={[tLanguage(`keywords.${locale}`)]}
                  lang={locale}
                  data-checked={locale === activeLocale}
                  onSelect={() => run(() => switchLocale(locale))}
                >
                  <LocaleFlag locale={locale} />
                  {tLanguage(locale)}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
