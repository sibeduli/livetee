import { useTranslations } from "next-intl";

import { SiteLogo } from "@/components/site-settings";
import { useSlideTitle } from "@/hooks/use-slide-title";
import type { TournamentStatus } from "@/lib/tournament/options";
import type { TvSlide } from "@/lib/tv/slides";

export function SlideHeader({ name, status, slide }: { name: string; status: TournamentStatus; slide: TvSlide }) {
  const t = useTranslations("Tv");
  const getTitle = useSlideTitle();

  return (
    <header className="mb-[2vh] flex h-[11vh] shrink-0 items-center gap-[2.5vh]">
      <SiteLogo size="tv" />
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[4.6vh] leading-tight font-semibold">{name}</h1>
        <p className="text-muted-foreground truncate text-[3.2vh] leading-tight">
          {getTitle(slide)}
          {slide.pageCount > 1 && ` · ${t("page", { page: slide.page, total: slide.pageCount })}`}
        </p>
      </div>
      {status === "running" && (
        <p className="flex shrink-0 items-center gap-[1.2vh] rounded-full border px-[2.4vh] py-[1vh] text-[3vh] font-semibold">
          <span aria-hidden className="bg-destructive size-[1.8vh] rounded-full" />
          Live
        </p>
      )}
    </header>
  );
}
