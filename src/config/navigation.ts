import {
  ClipboardPen,
  LandPlot,
  LayoutDashboard,
  Lock,
  type LucideIcon,
  Palette,
  ShieldCheck,
  Trophy,
  Tv,
  UserCog,
  Users,
} from "lucide-react";
import type { Messages } from "next-intl";

type NavigationKey = keyof Messages["Navigation"];

export type PageId =
  "dashboard" | "tournaments" | "scores" | "validation" | "screens" | "course" | "users" | "roles" | "appearance";

interface NavigationGroup {
  id: number;
  labelKey: NavigationKey;
  items: { id: PageId; titleKey: NavigationKey; url: string; icon: LucideIcon; adminOnly?: boolean }[];
}

export const navigation: NavigationGroup[] = [
  {
    id: 1,
    labelKey: "main",
    items: [
      { id: "dashboard", titleKey: "dashboard", url: "/dashboard", icon: LayoutDashboard },
      { id: "tournaments", titleKey: "tournaments", url: "/dashboard/tournaments", icon: Trophy },
      { id: "scores", titleKey: "scores", url: "/dashboard/scores", icon: ClipboardPen },
      { id: "validation", titleKey: "validation", url: "/dashboard/validation", icon: ShieldCheck },
      { id: "screens", titleKey: "screens", url: "/dashboard/screens", icon: Tv },
      { id: "course", titleKey: "course", url: "/dashboard/course", icon: LandPlot },
    ],
  },
  {
    id: 2,
    labelKey: "administration",
    items: [
      { id: "users", titleKey: "users", url: "/dashboard/users", icon: Users, adminOnly: true },
      { id: "roles", titleKey: "roles", url: "/dashboard/roles", icon: Lock, adminOnly: true },
      { id: "appearance", titleKey: "appearance", url: "/dashboard/appearance", icon: Palette, adminOnly: true },
    ],
  },
];

export const pages = navigation.flatMap((group) => group.items);

/** Open to everyone who is signed in, so it is not part of the role permissions. */
export const accountPage = {
  titleKey: "settings",
  url: "/dashboard/settings",
  icon: UserCog,
} satisfies { titleKey: NavigationKey; url: string; icon: LucideIcon };

/** Also true for pages below it, such as one tournament. The dashboard itself only matches exactly. */
export function isCurrentPage(url: string, pathname: string) {
  return pathname === url || (url !== "/dashboard" && pathname.startsWith(`${url}/`));
}
