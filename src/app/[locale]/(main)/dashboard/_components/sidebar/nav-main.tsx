"use client";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { isCurrentPage } from "@/config/navigation";
import type { NavGroup } from "@/hooks/use-navigation";
import { Link, usePathname } from "@/i18n/navigation";

export function NavMain({ items }: { readonly items: readonly NavGroup[] }) {
  const path = usePathname();
  const { setOpenMobile } = useSidebar();

  return items.map((group) => (
    <SidebarGroup key={group.id}>
      <SidebarGroupLabel className="group-data-[collapsible=icon]:pointer-events-none">{group.label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {group.items.map((item) => (
            <SidebarMenuItem key={item.id}>
              <SidebarMenuButton asChild tooltip={item.title} isActive={isCurrentPage(item.url, path)}>
                <Link
                  prefetch={false}
                  href={item.url}
                  aria-current={isCurrentPage(item.url, path) ? "page" : undefined}
                  onClick={() => setOpenMobile(false)}
                >
                  <item.icon />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  ));
}
