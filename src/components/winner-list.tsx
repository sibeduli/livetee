import { Trophy } from "lucide-react";
import { useTranslations } from "next-intl";

import { useAwardTitle } from "@/hooks/use-award-title";
import { groupBy } from "@/lib/group-by";
import type { PublicWinner } from "@/server/winners";

/** Confirmed winners, grouped by prize. */
export function WinnerList({ winners }: { winners: PublicWinner[] }) {
  const t = useTranslations("Awards");
  const getTitle = useAwardTitle();
  const groups = groupBy(winners, getTitle);

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {[...groups].map(([title, places]) => (
        <li key={title} className="bg-card rounded-xl border p-4 wrap-anywhere">
          <h3 className="mb-2 flex items-center gap-2 font-semibold">
            <Trophy aria-hidden className="size-5 shrink-0" />
            {title}
          </h3>
          <ol className="flex flex-col gap-1">
            {places.map(({ place, name, category }) => (
              <li key={`${place} ${name}`} className="flex gap-3">
                {category !== "special" && places.length > 1 && (
                  <span className="text-muted-foreground">
                    <span className="sr-only">{t("placeLabel")} </span>
                    {place}
                  </span>
                )}
                <span className="font-medium">{name}</span>
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ul>
  );
}
