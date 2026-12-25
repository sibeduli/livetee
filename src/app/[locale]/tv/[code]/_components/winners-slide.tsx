import { Trophy } from "lucide-react";

import { useAwardTitle } from "@/hooks/use-award-title";
import type { TvSlide } from "@/lib/tv/slides";

export function WinnersSlide({ slide }: { slide: Extract<TvSlide, { type: "winners" }> }) {
  const getTitle = useAwardTitle();

  return (
    <ul className="grid min-h-0 flex-1 grid-cols-2 grid-rows-3 gap-[2vh]">
      {slide.winners.map((places) => (
        <li
          key={getTitle(places[0])}
          className="bg-card flex min-w-0 flex-col justify-center gap-[0.8vh] rounded-[1.5vh] border px-[2vw]"
        >
          <h2 className="text-muted-foreground flex items-center gap-[1vw] truncate text-[3.2vh] font-medium">
            <Trophy aria-hidden className="size-[3.6vh] shrink-0" />
            {getTitle(places[0])}
          </h2>
          {places.map(({ place, name }) => (
            <p key={`${place} ${name}`} className="truncate text-[4vh] leading-tight font-semibold">
              {places.length > 1 && <span className="text-muted-foreground mr-[1.2vw] font-normal">{place}</span>}
              {name}
            </p>
          ))}
        </li>
      ))}
    </ul>
  );
}
