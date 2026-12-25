"use client";

import { useState } from "react";

import { CloudOff } from "lucide-react";
import { useTranslations } from "next-intl";

import { SiteLogo, useSiteSettings } from "@/components/site-settings";
import { useTvConnection } from "@/hooks/use-tv-connection";
import { getSlides } from "@/lib/tv/slides";
import type { TvContent } from "@/server/tv";

import { RankingSlide } from "./ranking-slide";
import { SlideHeader } from "./slide-header";
import { WinnersSlide } from "./winners-slide";

const listSlides = ({ leaderboard, winners, state }: TvContent) =>
  leaderboard ? getSlides(leaderboard, winners, state.rowLimit) : [];

/** Sizes follow the screen (vh and vw), so the text is just as readable on every TV. */
export function Tv({ initial }: { initial: TvContent }) {
  const t = useTranslations("Tv");
  const { siteName, courseName } = useSiteSettings();
  const [isGone, setIsGone] = useState(false);
  const { content, isOnline, slide } = useTvConnection(initial, {
    role: "tv",
    countSlides: (current) => listSlides(current).length,
    onGone: () => setIsGone(true),
  });
  const { leaderboard } = content;
  const current = isGone ? undefined : listSlides(content)[slide];

  return (
    <main className="dark bg-background text-foreground fixed inset-0 z-50 flex cursor-none flex-col overflow-hidden p-[2.5vh]">
      {leaderboard && current ? (
        <>
          <SlideHeader name={leaderboard.name} status={leaderboard.status} slide={current} />
          {current.type === "ranking" ? (
            <RankingSlide slide={current} hasNet={leaderboard.hasNet} />
          ) : (
            <WinnersSlide slide={current} />
          )}
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-[3vh] text-center">
          <SiteLogo size="tv" />
          <p className="text-[7vh] leading-tight font-semibold">{isGone ? t("goneTitle") : siteName}</p>
          <p className="text-muted-foreground text-[4vh]">
            {isGone ? t("goneDescription") : (leaderboard?.name ?? courseName)}
          </p>
          {!isGone && leaderboard && <p className="text-muted-foreground text-[3.5vh]">{t("noScores")}</p>}
        </div>
      )}
      {!isOnline && !isGone && (
        <p className="bg-popover absolute right-[2.5vh] bottom-[2.5vh] flex items-center gap-[1vh] rounded-lg border px-[2vh] py-[1vh] text-[2.4vh]">
          <CloudOff aria-hidden className="size-[2.8vh]" />
          {t("reconnecting")}
        </p>
      )}
    </main>
  );
}
