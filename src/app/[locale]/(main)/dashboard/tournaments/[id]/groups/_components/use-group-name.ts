import { useTranslations } from "next-intl";

import type { GroupRow } from "@/server/groups";

/** 1A for a shotgun start, or the time and hole for tee times. */
export function useGroupName() {
  const t = useTranslations("Groups");

  return ({ startHole, letter, teeTime }: Pick<GroupRow, "startHole" | "letter" | "teeTime">) => {
    if (teeTime) return t("teeTimeName", { time: teeTime, hole: startHole });
    return letter ? `${startHole}${letter}` : t("holeName", { hole: startHole });
  };
}
