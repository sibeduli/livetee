import { cn } from "cn";
import { useTranslations } from "next-intl";

import { formatToPar } from "@/lib/score/schema";
import type { TvSlide } from "@/lib/tv/slides";

interface RankingSlideProps {
  slide: Extract<TvSlide, { type: "ranking" }>;
  hasNet: boolean;
}

export function RankingSlide({ slide, hasNet }: RankingSlideProps) {
  const t = useTranslations("Leaderboard");
  const columns = cn(
    "grid items-center gap-x-[2vw] px-[2vw]",
    hasNet ? "grid-cols-[8vw_minmax(0,1fr)_10vw_16vw_10vw]" : "grid-cols-[8vw_minmax(0,1fr)_10vw_16vw]",
  );

  return (
    <section className="bg-card flex min-h-0 flex-1 flex-col rounded-[1.5vh] border">
      <div
        aria-hidden
        className={cn(columns, "text-muted-foreground h-[6vh] shrink-0 border-b text-[2.8vh] font-medium")}
      >
        <span>{t("position")}</span>
        <span>{t("name")}</span>
        <span className="text-right">{t("thru")}</span>
        <span className="text-right">{t("gross")}</span>
        {hasNet && <span className="text-right">{t("net")}</span>}
      </div>
      <ol className="grid min-h-0 flex-1 grid-rows-10">
        {slide.rows.map(({ row, position }) => (
          <li
            key={row.id}
            className={cn(columns, "border-b text-[4.2vh] leading-none font-semibold tabular-nums last:border-b-0")}
          >
            <span>{position ? `${position.isTied ? "T" : ""}${position.place}` : "–"}</span>
            <span className="truncate py-[0.5vh]">
              {row.name}
              {row.members.length > 0 && (
                <span className="text-muted-foreground ml-[1.5vw] text-[2.6vh] font-normal">
                  {row.members.join(", ")}
                </span>
              )}
            </span>
            <span className="text-right">{row.result.currentHoles}</span>
            <span className="text-right">
              <span className="text-muted-foreground mr-[1vw] text-[2.8vh] font-normal">
                {formatToPar(row.result.toPar)}
              </span>
              {row.result.strokes}
            </span>
            {hasNet && <span className="text-right">{row.result.net?.strokes ?? "–"}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}
