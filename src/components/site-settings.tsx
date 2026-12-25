"use client";

import { createContext, type ReactNode, use } from "react";

import Image from "next/image";

import { cn } from "cn";
import { LandPlot } from "lucide-react";

export interface SiteSettings {
  siteName: string;
  courseName: string;
  logoUrl: string | null;
  darkLogoUrl: string | null;
  /** Whether people may choose their own display mode and text size. */
  allowPersonalDisplay: boolean;
}

const SiteSettingsContext = createContext<SiteSettings>({
  siteName: "",
  courseName: "",
  logoUrl: null,
  darkLogoUrl: null,
  allowPersonalDisplay: true,
});

export const useSiteSettings = () => use(SiteSettingsContext);

export function SiteSettingsProvider({ children, ...settings }: SiteSettings & { children: ReactNode }) {
  return <SiteSettingsContext value={settings}>{children}</SiteSettingsContext>;
}

export function SiteLogo({ size }: { size: "small" | "large" }) {
  const { logoUrl, darkLogoUrl } = useSiteSettings();
  const sizeClass = size === "large" ? "h-20 w-40 object-contain" : "size-8 shrink-0 object-contain";
  const image = (url: string, className?: string) => (
    <Image unoptimized src={url} alt="" width={160} height={80} className={cn(sizeClass, className)} />
  );

  if (!logoUrl) return <LandPlot aria-hidden className={size === "large" ? "size-12" : "size-5"} />;
  if (!darkLogoUrl) return image(logoUrl);
  return (
    <>
      {image(logoUrl, "dark:hidden")}
      {image(darkLogoUrl, "hidden dark:block")}
    </>
  );
}
