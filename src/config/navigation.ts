import { LayoutDashboard, Lock, type LucideIcon, Users } from "lucide-react";
import type { Messages } from "next-intl";

type NavigationKey = keyof Messages["Navigation"];

interface NavigationGroup {
  id: number;
  labelKey: NavigationKey;
  items: { id: string; titleKey: NavigationKey; url: string; icon: LucideIcon }[];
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
      { id: "users", titleKey: "users", url: "/dashboard/users", icon: Users },
      { id: "roles", titleKey: "roles", url: "/dashboard/roles", icon: Lock },
    ],
  },
];
