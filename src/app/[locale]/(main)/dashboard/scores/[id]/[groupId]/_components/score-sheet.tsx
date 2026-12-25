"use client";

import { useState, useTransition } from "react";

import { ArrowLeft, CloudOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { useWarnUnsaved } from "@/components/unsaved-changes";
import { useGroupName } from "@/hooks/use-group-name";
import { Link } from "@/i18n/navigation";
import { HOLE_COUNT } from "@/lib/course/schema";
import type { ScoreSheetData } from "@/server/score-entry";

import { saveScoresAction } from "../actions";
import { HolePicker } from "./hole-picker";
import { StrokesInput } from "./strokes-input";
import { useScoreDrafts } from "./use-score-drafts";

export function ScoreSheet({ event, roundId, group, pars, scores, lockedIds }: ScoreSheetData) {
  const t = useTranslations("Scores");
  const name = useGroupName()(group);
  const [hole, setHole] = useState(group.startHole);
  const [hasFailed, setHasFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const { entries, getStrokes, setStrokes, clear } = useScoreDrafts(scores);
  useWarnUnsaved(entries.length > 0);

  const par = pars[hole - 1];
  const nextHole = (hole % HOLE_COUNT) + 1;
  const isLastHole = nextHole === group.startHole;
  const isDone = (number: number) => group.units.every((unit) => getStrokes(unit.id, number) !== null);

  const onSave = () =>
    startTransition(async () => {
      const isSaved = entries.length === 0 || (await saveScoresAction(event.id, group.id, entries).catch(() => false));
      setHasFailed(!isSaved);
      if (!isSaved) {
        toast.error(t("notSaved"));
        return;
      }
      if (entries.length > 0) toast.success(t("saved"));
      startTransition(() => {
        clear();
        if (!isLastHole) setHole(nextHole);
      });
    });

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <Button asChild variant="ghost">
          <Link href={`/dashboard/scores/${event.id}?round=${roundId}`}>
            <ArrowLeft data-icon="inline-start" />
            {t("backToFlights")}
          </Link>
        </Button>
        <PageHeader title={t("flight", { name })} description={event.name} />
      </div>

      <HolePicker current={hole} isDone={isDone} onChange={setHole} />

      <section aria-labelledby="hole-title" className="bg-card rounded-xl border">
        <h2 id="hole-title" className="flex items-baseline justify-between gap-4 border-b p-4 text-2xl font-semibold">
          {t("hole", { hole })}
          <span className="text-muted-foreground text-lg font-medium">{t("par", { par })}</span>
        </h2>
        {group.units.map((unit) => (
          <StrokesInput
            key={unit.id}
            unit={unit}
            pars={pars}
            par={par}
            strokes={getStrokes(unit.id, hole)}
            allStrokes={pars.map((_, index) => getStrokes(unit.id, index + 1))}
            isLocked={lockedIds.includes(unit.id)}
            disabled={pending || lockedIds.includes(unit.id)}
            onChange={(strokes) => setStrokes(unit.id, hole, strokes)}
          />
        ))}
      </section>

      <div className="bg-popover sticky bottom-4 z-40 flex flex-col gap-2 rounded-xl border p-3 shadow-lg">
        {hasFailed && entries.length > 0 && (
          <p role="alert" className="text-warning flex items-start gap-2">
            <CloudOff aria-hidden className="mt-0.5 size-5 shrink-0" />
            {t("notSavedHelp")}
          </p>
        )}
        <SubmitButton type="button" size="lg" pending={pending} onClick={onSave}>
          {isLastHole ? t("save") : t("saveNext", { hole: nextHole })}
        </SubmitButton>
      </div>
    </div>
  );
}
