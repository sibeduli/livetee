import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { getAppearance } from "@/server/appearance";

export default async function Layout({ children }: { children: ReactNode }) {
  const { footerText, footerLinks } = await getAppearance();

  return (
    <div className="flex min-h-dvh flex-col">
      {children}
      <SiteFooter footerText={footerText} footerLinks={footerLinks} />
    </div>
  );
}
