import { useTranslations } from "next-intl";

import type { AwardCategory } from "@/lib/tournament/options";

/** For example "Nett Divisi A", so an award always names its division. */
export function useAwardTitle() {
  const t = useTranslations("Awards");

  return ({ category, title }: { category: AwardCategory; title: string | null }) => {
    if (category === "special") return title ?? "";
    if (category === "bestGross") return t("bestGross");
    return title ? t(`${category}Division`, { division: title }) : t(category);
  };
}
