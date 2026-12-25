import { useTranslations } from "next-intl";

import { canViewPage, navigation } from "@/config/navigation";

export function useNavigation(role: string | null | undefined) {
  const t = useTranslations("Navigation");

  return navigation
    .map(({ labelKey, items, ...group }) => ({
      ...group,
      label: t(labelKey),
      items: items
        .filter((item) => canViewPage(role, item.id))
        .map(({ titleKey, ...item }) => ({ ...item, title: t(titleKey) })),
    }))
    .filter((group) => group.items.length > 0);
}

export type NavGroup = ReturnType<typeof useNavigation>[number];
