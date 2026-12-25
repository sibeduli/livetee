import { useTranslations } from "next-intl";

import { navigation } from "@/config/navigation";

export function useNavigation() {
  const t = useTranslations("Navigation");

  return navigation.map(({ labelKey, items, ...group }) => ({
    ...group,
    label: t(labelKey),
    items: items.map(({ titleKey, ...item }) => ({ ...item, title: t(titleKey) })),
  }));
}

export type NavGroup = ReturnType<typeof useNavigation>[number];
export type NavItem = NavGroup["items"][number];
