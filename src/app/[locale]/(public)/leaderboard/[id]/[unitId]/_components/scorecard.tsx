"use client";

import { ArrowLeft } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { useAutoRefresh } from "@/hooks/use-auto-refresh";
import { Link } from "@/i18n/navigation";
import { HOLE_COUNT } from "@/lib/course/schema";
import { formatToPar } from "@/lib/score/schema";
import type { PublicScorecard } from "@/server/leaderboard";

import { NineScores } from "./nine-scores";

const HALF = HOLE_COUNT / 2;

export function Scorecard(data: PublicScorecard) {
  const { tournamentId, tournamentName, isRunning, name, members, divisionName, pars, rounds } = data;
  const t = useTranslations("Scorecard");
  const tLeaderboard = useTranslations("Leaderboard");
  const format = useFormatter();
  useAutoRefresh(isRunning);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-2 wrap-anywhere">
        <Button asChild variant="ghost">
          <Link href={`/leaderboard/${tournamentId}`}>
            <ArrowLeft data-icon="inline-start" />
            {t("back")}
          </Link>
        </Button>
        <PageHeader
          title={name}
          description={[
            tournamentName,
            divisionName && tLeaderboard("divisionName", { name: divisionName }),
            members.join(", "),
          ]
            .filter(Boolean)
            .join(" · ")}
        />
      </div>
      {rounds.map(({ number, date, strokes }) => {
        const played = strokes.flatMap((value, hole) => (value === null ? [] : { value, par: pars[hole] }));
        const total = played.reduce((sum, item) => sum + item.value, 0);
        const toPar = played.reduce((sum, item) => sum + item.value - item.par, 0);
        return (
          <section key={number} className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">
              {rounds.length > 1 && `${tLeaderboard("round", { round: number })}, `}
              {format.dateTime(new Date(`${date}T00:00:00Z`), { dateStyle: "medium", timeZone: "UTC" })}
            </h2>
            {played.length === 0 ? (
              <p className="text-muted-foreground">{t("empty")}</p>
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <NineScores title={t("out")} from={0} to={HALF} pars={pars} strokes={strokes} />
                  <NineScores title={t("in")} from={HALF} to={HOLE_COUNT} pars={pars} strokes={strokes} />
                </div>
                <p className="bg-muted flex justify-between gap-3 rounded-lg px-4 py-3 text-xl font-semibold">
                  {t("total")}
                  <strong>
                    {total} ({formatToPar(toPar)})
                  </strong>
                </p>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
