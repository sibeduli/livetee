"use client";

import { SiteLogo, useSiteSettings } from "@/components/site-settings";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import type { PageId } from "@/config/navigation";
import { useNavigation } from "@/hooks/use-navigation";
import { Link } from "@/i18n/navigation";

import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user: { name: string; email: string };
  viewablePages: readonly PageId[];
}

export function AppSidebar({ user, viewablePages, ...props }: AppSidebarProps) {
  const navigation = useNavigation(viewablePages);
  const { setOpenMobile } = useSidebar();
  const { siteName } = useSiteSettings();

  return (
    <Sidebar {...props} collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className="h-auto min-h-(--control-height) pr-14 md:pr-3">
              <Link prefetch={false} href="/dashboard" onClick={() => setOpenMobile(false)}>
                <SiteLogo size="small" />
                <span className="font-semibold whitespace-normal!">{siteName}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navigation} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}
