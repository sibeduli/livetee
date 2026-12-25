"use client";

import { useState } from "react";

import { cn } from "cn";
import { ArrowLeft, Search } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { FilterSelect } from "@/components/filter-select";
import { TournamentStatus } from "@/components/tournament-status";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { WinnerList } from "@/components/winner-list";
import { useAutoRefresh } from "@/hooks/use-auto-refresh";
import { Link } from "@/i18n/navigation";
import { rankRows } from "@/lib/leaderboard/rank";
import type { LeaderboardData } from "@/server/leaderboard";
import type { PublicWinner } from "@/server/winners";

import { getNumbersClass, getRowClass, ResultRow } from "./result-row";

export function Leaderboard(data: LeaderboardData & { winners: PublicWinner[] }) {
  const { id, name, status, rows, divisions, roundCount, hasNet, isSystem36, updatedAt, winners } = data;
  const t = useTranslations("Leaderboard");
  const format = useFormatter();
  const [divisionId, setDivisionId] = useState<string | undefined>();
  const [search, setSearch] = useState("");
  const isFinished = status === "finished";
  useAutoRefresh(status === "running");

  // Positions are worked out before the search, so searching never changes them.
  const ranked = rankRows(
    rows.filter((row) => !divisionId || row.divisionId === divisionId),
    { hasNet, isFinished, roundCount },
  );
  const words = search.trim().toLowerCase();
  const found = ranked.filter(({ row }) =>
    [row.name, ...row.members].some((text) => text.toLowerCase().includes(words)),
  );
  const divisionNames = new Map(divisions.map((division) => [division.id, division.name]));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-start gap-2 wrap-anywhere">
        <Button asChild variant="ghost">
          <Link href="/leaderboard">
            <ArrowLeft data-icon="inline-start" />
            {t("back")}
          </Link>
        </Button>
        <TournamentStatus status={status} />
        <h1 className="text-2xl font-semibold tracking-tight">{name}</h1>
        {status === "running" && (
          <p className="text-muted-foreground">
            {t("updated", { time: format.dateTime(updatedAt, { hour: "2-digit", minute: "2-digit" }) })}
          </p>
        )}
      </div>

      {winners.length > 0 && (
        <section aria-labelledby="winners-title" className="flex flex-col gap-3">
          <h2 id="winners-title" className="text-xl font-semibold">
            {t("winners")}
          </h2>
          <WinnerList winners={winners} />
        </section>
      )}

      <div className="flex flex-wrap gap-3">
        {divisions.length > 0 && (
          <FilterSelect
            label={t("division")}
            value={divisionId}
            options={divisions.map((division) => ({ value: division.id, label: division.name }))}
            onChange={setDivisionId}
          />
        )}
        <InputGroup className="sm:w-60">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label={t("search")}
            placeholder={t("search")}
            value={search}
            onChange={(change) => setSearch(change.target.value)}
          />
        </InputGroup>
      </div>

      <p className="text-muted-foreground">
        {hasNet && `${t(isSystem36 ? "netHelpSystem36" : "netHelp")} `}
        {t("tapName")}
      </p>

      {found.length === 0 ? (
        <p className="py-6">{t(ranked.length === 0 ? "noPlayers" : "notFound")}</p>
      ) : (
        <div className="bg-card @container rounded-xl border">
          <div
            aria-hidden
            className={cn(getRowClass(hasNet), "text-muted-foreground hidden border-b font-medium @xl:grid")}
          >
            <span>{t("position")}</span>
            <span>{t("name")}</span>
            <span className={cn(getNumbersClass(hasNet), "text-right")}>
              <span>{t("thru")}</span>
              <span>{t("gross")}</span>
              {hasNet && <span>{t("net")}</span>}
            </span>
          </div>
          <ol>
            {found.map(({ row, position }) => (
              <ResultRow
                key={row.id}
                tournamentId={id}
                row={row}
                position={position}
                hasNet={hasNet}
                divisionName={(row.divisionId && divisionNames.get(row.divisionId)) || null}
                roundCount={roundCount}
                isFinished={isFinished}
              />
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
