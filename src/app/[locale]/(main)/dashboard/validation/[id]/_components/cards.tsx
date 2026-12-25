"use client";

import { useState } from "react";

import { ArrowLeft, ChevronRight, CircleDashed, ClipboardCheck, Lock, Search, Trophy } from "lucide-react";
import { useTranslations } from "next-intl";

import { FilterSelect } from "@/components/filter-select";
import { PageHeader } from "@/components/page-header";
import { RefreshButton } from "@/components/refresh-button";
import { RoundTabs } from "@/components/round-tabs";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { useGroupName } from "@/hooks/use-group-name";
import { Link } from "@/i18n/navigation";
import { HOLE_COUNT } from "@/lib/course/schema";
import type { ValidationCard, ValidationRound } from "@/server/validation";

const STATUSES = ["ready", "incomplete", "locked"] as const;
const STATUS_ICONS = { ready: ClipboardCheck, incomplete: CircleDashed, locked: Lock };

function getStatus({ lock, holesDone }: ValidationCard): (typeof STATUSES)[number] {
  if (lock) return "locked";
  return holesDone === HOLE_COUNT ? "ready" : "incomplete";
}

export function Cards({ event, rounds, roundId, cards }: ValidationRound) {
  const t = useTranslations("ScoreCheck");
  const getGroupName = useGroupName();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string | undefined>();
  const words = search.trim().toLowerCase();

  const found = cards
    .map((card) => ({ ...card, status: getStatus(card), flight: card.start ? getGroupName(card.start) : "" }))
    .filter((card) => !status || card.status === status)
    .filter(({ unit, flight }) =>
      [flight, unit.name, ...unit.members].some((text) => text.toLowerCase().includes(words)),
    )
    .sort((a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status));
  const lockedCount = cards.filter((card) => card.lock).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <Button asChild variant="ghost">
          <Link href="/dashboard/validation">
            <ArrowLeft data-icon="inline-start" />
            {t("back")}
          </Link>
        </Button>
        <div className="flex w-full flex-wrap items-start justify-between gap-4">
          <PageHeader title={event.name} description={t("progress", { done: lockedCount, total: cards.length })} />
          <div className="flex flex-wrap gap-2">
            <RefreshButton />
            <Button asChild variant="outline">
              <Link prefetch={false} href={`/dashboard/validation/${event.id}/winners`}>
                <Trophy data-icon="inline-start" />
                {t("winners")}
              </Link>
            </Button>
          </div>
        </div>
      </div>
      {rounds.length > 1 && <RoundTabs path={`/dashboard/validation/${event.id}`} rounds={rounds} roundId={roundId} />}

      <div className="flex flex-wrap gap-3">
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
        <FilterSelect
          label={t("status")}
          value={status}
          options={STATUSES.map((value) => ({ value, label: t(`statuses.${value}`) }))}
          onChange={setStatus}
        />
      </div>

      {found.length === 0 && <p>{t("notFound")}</p>}
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {found.map(({ unit, status: cardStatus, flight, holesDone }) => {
          const Icon = STATUS_ICONS[cardStatus];
          return (
            <li key={unit.id}>
              <Link
                prefetch={false}
                href={`/dashboard/validation/${event.id}/cards/${unit.id}?round=${roundId}`}
                className="bg-card hover:bg-muted focus-visible:ring-ring flex h-full items-center gap-3 rounded-xl border p-4 outline-none focus-visible:ring-2"
              >
                <Icon aria-hidden className="size-6 shrink-0" />
                <span className="min-w-0 flex-1 wrap-anywhere">
                  <span className="block text-lg font-semibold">{unit.name}</span>
                  <span className="text-muted-foreground block">
                    {[
                      flight && t("flight", { name: flight }),
                      cardStatus === "incomplete"
                        ? t("holes", { done: holesDone, total: HOLE_COUNT })
                        : t(`statuses.${cardStatus}`),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <ChevronRight aria-hidden className="size-5 shrink-0" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
