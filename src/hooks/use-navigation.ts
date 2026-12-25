import { useTranslations } from "next-intl";

import { navigation, type PageId } from "@/config/navigation";

export function useNavigation(viewablePages: readonly PageId[]) {
  const t = useTranslations("Navigation");

  return navigation
    .map(({ labelKey, items, ...group }) => ({
      ...group,
      label: t(labelKey),
      items: items
        .filter((item) => viewablePages.includes(item.id))
        .map(({ titleKey, ...item }) => ({ ...item, title: t(titleKey) })),
    }))
    .filter((group) => group.items.length > 0);
}

export type NavGroup = ReturnType<typeof useNavigation>[number];
