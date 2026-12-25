import type { ReactNode } from "react";

import { cookies } from "next/headers";

import { cn } from "cn";

import { AccountPreferencesProvider } from "@/components/account-preferences";
import { LanguageSwitcher } from "@/components/language-switcher";
import { SiteFooter } from "@/components/site-footer";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { UnsavedChangesProvider } from "@/components/unsaved-changes";
import { getAppearance } from "@/server/appearance";
import { getAccountPreferences } from "@/server/preferences";
import { getViewablePages } from "@/server/roles";
import { getPreference } from "@/server/server-actions";
import { requireUser } from "@/server/session";

import { PageBreadcrumb } from "./_components/header/page-breadcrumb";
import { SearchDialog } from "./_components/header/search-dialog";
import { AppSidebar } from "./_components/sidebar/app-sidebar";

export default async function Layout({ children }: Readonly<{ children: ReactNode }>) {
  const { id, name, email, role } = await requireUser();
  const viewablePages = getViewablePages(role);
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";
  const [variant, { collapsibleSidebar, breadcrumbs, footerText, footerLinks }] = await Promise.all([
    getPreference("sidebar_variant"),
    getAppearance(),
  ]);

  return (
    <AccountPreferencesProvider saved={getAccountPreferences(id)}>
      <UnsavedChangesProvider>
        <SidebarProvider
          defaultOpen={defaultOpen}
          open={collapsibleSidebar ? undefined : true}
          style={
            {
              "--sidebar-width": "calc(var(--spacing) * 68)",
            } as React.CSSProperties
          }
        >
          <AppSidebar user={{ name, email }} viewablePages={viewablePages} variant={variant} />
          <SidebarInset
            className={cn(
              "peer-data-[variant=inset]:border",
              "[--dashboard-header-height:--spacing(16)]",
              "min-w-0 overflow-x-clip",
            )}
          >
            <header
              className={cn(
                "flex h-16 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-16",
                // Handle sticky navbar style with conditional classes so blur, background, z-index, and rounded corners remain consistent across all SidebarVariant layouts.
                "[html[data-navbar-style=sticky]_&]:bg-background/50 [html[data-navbar-style=sticky]_&]:sticky [html[data-navbar-style=sticky]_&]:top-0 [html[data-navbar-style=sticky]_&]:z-50 [html[data-navbar-style=sticky]_&]:overflow-hidden [html[data-navbar-style=sticky]_&]:rounded-t-[inherit] [html[data-navbar-style=sticky]_&]:backdrop-blur-md",
              )}
            >
              <div className="flex w-full items-center justify-between px-2 sm:px-4 lg:px-6">
                <div className="flex items-center gap-1 lg:gap-2">
                  <SidebarTrigger className={cn("-ml-1", !collapsibleSidebar && "md:hidden")} />
                  <Separator
                    orientation="vertical"
                    className={cn(
                      "mx-2 hidden data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center sm:block",
                      !collapsibleSidebar && "md:hidden",
                    )}
                  />
                  <SearchDialog viewablePages={viewablePages} />
                </div>
                <div className="flex items-center gap-2">
                  <LanguageSwitcher />
                  <ThemeSwitcher />
                </div>
              </div>
            </header>
            {/* Pages can set data-content-padding="false" to render full-bleed app layouts. */}
            <div className="min-h-0 min-w-0 flex-1 overflow-x-clip p-4 has-data-[content-padding=false]:p-0 md:p-6 md:has-data-[content-padding=false]:p-0">
              <div className="w-full [html[data-content-layout=centered]_&]:mx-auto [html[data-content-layout=centered]_&]:max-w-7xl">
                {breadcrumbs && <PageBreadcrumb viewablePages={viewablePages} />}
                {children}
              </div>
            </div>
            <SiteFooter footerText={footerText} footerLinks={footerLinks} />
          </SidebarInset>
        </SidebarProvider>
      </UnsavedChangesProvider>
    </AccountPreferencesProvider>
  );
}
