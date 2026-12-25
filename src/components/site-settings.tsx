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

/** The TV size follows the height of the screen. */
const LOGO_SIZES = {
  small: { image: "size-8 shrink-0", icon: "size-5" },
  large: { image: "h-20 w-40", icon: "size-12" },
  tv: { image: "h-[9vh] w-[14vh] shrink-0", icon: "size-[8vh] shrink-0" },
};

export function SiteLogo({ size }: { size: keyof typeof LOGO_SIZES }) {
  const { logoUrl, darkLogoUrl } = useSiteSettings();
  const image = (url: string, className?: string) => (
    <Image
      unoptimized
      src={url}
      alt=""
      width={160}
      height={80}
      className={cn("object-contain", LOGO_SIZES[size].image, className)}
    />
  );

  if (!logoUrl) return <LandPlot aria-hidden className={LOGO_SIZES[size].icon} />;
  if (!darkLogoUrl) return image(logoUrl);
  return (
    <>
      {image(logoUrl, "dark:hidden")}
      {image(darkLogoUrl, "hidden dark:block")}
    </>
  );
}

/** Logo, site name and course name for the top of public pages. */
export function PublicBrand() {
  const { siteName, courseName } = useSiteSettings();

  return (
    <span className="flex items-center gap-3">
      <SiteLogo size="small" />
      <span className="min-w-0 wrap-anywhere">
        <span className="block font-semibold">{siteName}</span>
        {courseName && <span className="text-muted-foreground block text-sm">{courseName}</span>}
      </span>
    </span>
  );
}
