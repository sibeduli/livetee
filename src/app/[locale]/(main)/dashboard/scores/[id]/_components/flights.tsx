"use client";

import { useState } from "react";

import { ArrowLeft, ChevronRight, CircleCheck, Flag, Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { RefreshButton } from "@/components/refresh-button";
import { RoundTabs } from "@/components/round-tabs";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { useGroupName } from "@/hooks/use-group-name";
import { Link } from "@/i18n/navigation";
import { HOLE_COUNT } from "@/lib/course/schema";
import type { ScoreRound } from "@/server/score-entry";

export function Flights({ event, rounds, roundId, groups, waitingCount }: ScoreRound) {
  const t = useTranslations("Scores");
  const getGroupName = useGroupName();
  const [search, setSearch] = useState("");
  const words = search.trim().toLowerCase();
  const found = groups.filter((group) =>
    [getGroupName(group), ...group.units.flatMap((unit) => [unit.name, ...unit.members])].some((text) =>
      text.toLowerCase().includes(words),
    ),
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <Button asChild variant="ghost">
          <Link href="/dashboard/scores">
            <ArrowLeft data-icon="inline-start" />
            {t("backToTournaments")}
          </Link>
        </Button>
        <div className="flex w-full flex-wrap items-start justify-between gap-4">
          <PageHeader title={event.name} description={t("flightsDescription")} />
          <RefreshButton />
        </div>
      </div>
      {rounds.length > 1 && <RoundTabs path={`/dashboard/scores/${event.id}`} rounds={rounds} roundId={roundId} />}
      {waitingCount > 0 && <p className="text-warning">{t("waiting", { count: waitingCount })}</p>}

      {groups.length === 0 ? (
        <EmptyState
          icon={Flag}
          title={t("noFlightsTitle")}
          description={t("noFlightsDescription")}
          className="border"
        />
      ) : (
        <>
          <InputGroup className="md:w-80">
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
          {found.length === 0 && <p>{t("notFound")}</p>}
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {found.map((group) => (
              <li key={group.id}>
                <Link
                  prefetch={false}
                  href={`/dashboard/scores/${event.id}/${group.id}`}
                  className="bg-card hover:bg-muted focus-visible:ring-ring flex h-full items-center gap-3 rounded-xl border p-4 outline-none focus-visible:ring-2"
                >
                  <span className="min-w-0 flex-1 wrap-anywhere">
                    <span className="block text-xl font-semibold">{getGroupName(group)}</span>
                    <span className="block">{group.units.map((unit) => unit.name).join(", ")}</span>
                    <span className="text-muted-foreground mt-1 flex items-center gap-1.5">
                      {group.holesDone === HOLE_COUNT && <CircleCheck aria-hidden className="size-5 shrink-0" />}
                      {t("progress", { done: group.holesDone, total: HOLE_COUNT })}
                    </span>
                  </span>
                  <ChevronRight aria-hidden className="size-5 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
