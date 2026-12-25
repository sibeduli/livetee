"use client";

import { createContext, type ReactNode, use } from "react";

import Image from "next/image";

import { LandPlot } from "lucide-react";

interface SiteBrand {
  siteName: string;
  logoUrl: string | null;
}

const SiteBrandContext = createContext<SiteBrand>({ siteName: "", logoUrl: null });

export const useSiteBrand = () => use(SiteBrandContext);

export function SiteBrandProvider({ children, ...brand }: SiteBrand & { children: ReactNode }) {
  return <SiteBrandContext value={brand}>{children}</SiteBrandContext>;
}

export function SiteLogo({ size }: { size: "small" | "large" }) {
  const { logoUrl } = useSiteBrand();
  const isLarge = size === "large";
  if (!logoUrl) return <LandPlot aria-hidden className={isLarge ? "size-12" : "size-5"} />;

  return (
    <Image
      unoptimized
      src={logoUrl}
      alt=""
      width={160}
      height={80}
      className={isLarge ? "h-20 w-40 object-contain" : "size-8 shrink-0 object-contain"}
    />
  );
}
