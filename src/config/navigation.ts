import { LayoutDashboard, Lock, type LucideIcon, Users } from "lucide-react";
import type { Messages } from "next-intl";

type NavigationKey = keyof Messages["Navigation"];

export type PageId = "dashboard" | "users" | "roles";

interface NavigationGroup {
  id: number;
  labelKey: NavigationKey;
  items: { id: PageId; titleKey: NavigationKey; url: string; icon: LucideIcon; adminOnly?: boolean }[];
}

export const navigation: NavigationGroup[] = [
  {
    id: 1,
    labelKey: "main",
    items: [{ id: "dashboard", titleKey: "dashboard", url: "/dashboard", icon: LayoutDashboard }],
  },
  {
    id: 2,
    labelKey: "administration",
    items: [
      { id: "users", titleKey: "users", url: "/dashboard/users", icon: Users, adminOnly: true },
      { id: "roles", titleKey: "roles", url: "/dashboard/roles", icon: Lock, adminOnly: true },
    ],
  },
];

export function canViewPage(role: string | null | undefined, pageId: PageId) {
  const page = navigation.flatMap((group) => group.items).find((item) => item.id === pageId);
  return page !== undefined && (!page.adminOnly || role === "admin");
}
