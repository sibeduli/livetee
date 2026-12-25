import type { CSSProperties, ReactNode } from "react";

import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";

import { SiteBrandProvider } from "@/components/site-brand";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { routing } from "@/i18n/routing";
import { getHtmlAttributes } from "@/lib/appearance/html-attributes";
import { getImageUrl } from "@/lib/appearance/settings";
import { fontVars } from "@/lib/fonts/registry";
import { PREFERENCE_DEFAULTS } from "@/lib/preferences/preferences-config";
import { ThemeBootScript } from "@/scripts/theme-boot";
import { getAppearance } from "@/server/appearance";
import { PreferencesStoreProvider } from "@/stores/preferences/preferences-provider";

import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const [t, { siteName }] = await Promise.all([getTranslations("Metadata"), getAppearance()]);
  return {
    applicationName: siteName,
    title: { default: siteName, template: `%s | ${siteName}` },
    description: t("description"),
  };
}

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const [locale, t, appearance] = await Promise.all([getLocale(), getTranslations("Metadata"), getAppearance()]);
  const preferences = { ...PREFERENCE_DEFAULTS, text_size: appearance.textSize };
  const { data, style } = getHtmlAttributes(appearance);

  return (
    <html
      lang={locale}
      data-theme-mode={preferences.theme_mode}
      data-theme-preset={preferences.theme_preset}
      data-content-layout={preferences.content_layout}
      data-navbar-style={preferences.navbar_style}
      data-sidebar-variant={preferences.sidebar_variant}
      data-sidebar-collapsible={preferences.sidebar_collapsible}
      data-font={preferences.font}
      data-text-size={preferences.text_size}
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
          <SiteBrandProvider
            siteName={appearance.siteName}
            logoUrl={appearance.logoId && getImageUrl(appearance.logoId)}
          >
            <TooltipProvider>
              <PreferencesStoreProvider initialValues={preferences}>
                {children}
                <Toaster containerAriaLabel={t("notifications")} />
              </PreferencesStoreProvider>
            </TooltipProvider>
          </SiteBrandProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
