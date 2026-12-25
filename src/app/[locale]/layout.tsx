import type { CSSProperties, ReactNode } from "react";

import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";

import { SiteSettingsProvider } from "@/components/site-settings";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { routing } from "@/i18n/routing";
import { getHtmlAttributes } from "@/lib/appearance/html-attributes";
import { getImageUrl } from "@/lib/appearance/settings";
import { fontVars } from "@/lib/fonts/registry";
import { PREFERENCE_DEFAULTS, type PreferenceValueMap } from "@/lib/preferences/preferences-config";
import { ThemeBootScript } from "@/scripts/theme-boot";
import { getAppearance } from "@/server/appearance";
import { getCourseDetails } from "@/server/course";
import { PreferencesStoreProvider } from "@/stores/preferences/preferences-provider";

import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const [t, { siteName, faviconId }] = await Promise.all([getTranslations("Metadata"), getAppearance()]);
  return {
    applicationName: siteName,
    title: { default: siteName, template: `%s | ${siteName}` },
    description: t("description"),
    icons: faviconId
      ? { icon: getImageUrl(faviconId), apple: getImageUrl(faviconId) }
      : { icon: ["/api/icon/32", "/api/icon/192"], apple: "/api/icon/180" },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const [locale, t, appearance, course] = await Promise.all([
    getLocale(),
    getTranslations("Metadata"),
    getAppearance(),
    getCourseDetails(),
  ]);
  const preferences: PreferenceValueMap = { ...PREFERENCE_DEFAULTS, text_size: appearance.textSize };
  const { siteName, logoId, darkLogoId, allowPersonalDisplay } = appearance;
  const { data, style } = getHtmlAttributes(appearance);

  return (
    <html
      lang={locale}
      data-theme-mode={preferences.theme_mode}
      data-theme-preset={preferences.theme_preset}
      data-navbar-style={preferences.navbar_style}
      data-sidebar-variant={preferences.sidebar_variant}
      data-text-size={preferences.text_size}
      data-personal-display={allowPersonalDisplay ? "on" : "off"}
      {...data}
      style={style as CSSProperties}
      suppressHydrationWarning
    >
      <head>
        {/* Applies theme and layout preferences on load to avoid flicker and unnecessary server rerenders. */}
        <ThemeBootScript />
      </head>
      <body className={`${fontVars} min-h-screen antialiased`}>
        <NextIntlClientProvider>
          <SiteSettingsProvider
            siteName={siteName}
            courseName={course.name}
            logoUrl={logoId && getImageUrl(logoId)}
            darkLogoUrl={darkLogoId && getImageUrl(darkLogoId)}
            allowPersonalDisplay={allowPersonalDisplay}
          >
            <TooltipProvider>
              <PreferencesStoreProvider initialValues={preferences} allowPersonalDisplay={allowPersonalDisplay}>
                {children}
                <Toaster containerAriaLabel={t("notifications")} />
              </PreferencesStoreProvider>
            </TooltipProvider>
          </SiteSettingsProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
