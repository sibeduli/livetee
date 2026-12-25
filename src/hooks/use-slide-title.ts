import { useTranslations } from "next-intl";

import type { TvSlide } from "@/lib/tv/slides";

export function useSlideTitle() {
  const t = useTranslations("Tv");

  return (slide: TvSlide) => {
    if (slide.type === "winners") return t("winners");
    return slide.divisionName ? t("division", { name: slide.divisionName }) : t("everyone");
  };
}
