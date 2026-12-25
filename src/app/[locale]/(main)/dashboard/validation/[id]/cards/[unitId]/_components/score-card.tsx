"use client";

import { useState, useTransition } from "react";

import { ArrowLeft, Lock, LockOpen } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { useUnsavedChanges, useWarnUnsaved } from "@/components/unsaved-changes";
import { useGroupName } from "@/hooks/use-group-name";
import { Link, useRouter } from "@/i18n/navigation";
import { HOLE_COUNT } from "@/lib/course/schema";
import { MAX_STROKES } from "@/lib/score/schema";
import type { ValidationCardData } from "@/server/validation";

import { lockCardAction, unlockCardAction, type ValidationResult } from "../actions";
import { NineHoles } from "./nine-holes";

const HALF = HOLE_COUNT / 2;

const toStrokes = (text: string) => {
  const value = Number(text);
  return /^\d{1,2}$/.test(text.trim()) && value >= 1 && value <= MAX_STROKES ? value : null;
};

export function ScoreCard({ event, roundId, card, pars, hasWinners }: ValidationCardData) {
  const t = useTranslations("ScoreCheck");
  const format = useFormatter();
  const router = useRouter();
  const getGroupName = useGroupName();
  const { setUnsaved } = useUnsavedChanges();
  const { unit, lock } = card;
  const saved = card.strokes.map((value) => (value === null ? "" : String(value)));
  const [texts, setTexts] = useState(saved);
  const [pending, startTransition] = useTransition();
  const isChanged = texts.some((text, index) => text !== saved[index]);
  const strokes = texts.map(toStrokes);
  const listPath = `/dashboard/validation/${event.id}?round=${roundId}` as const;
  useWarnUnsaved(!lock && isChanged);

  const run = (action: () => Promise<ValidationResult>, onDone: () => void) =>
    startTransition(async () => {
      const error = await action().catch(() => "failed" as const);
      if (error) toast.error(t(`errors.${error}`));
      else onDone();
    });
  const onLock = () => {
    const complete = strokes.filter((value) => value !== null);
    if (complete.length < HOLE_COUNT) {
      toast.error(t("errors.incomplete"));
      return;
    }
    run(
      () => lockCardAction(event.id, roundId, unit.id, complete),
      () => {
        setUnsaved(false);
        toast.success(t("lockedToast", { name: unit.name }));
        router.push(listPath);
      },
    );
  };
  const onUnlock = () =>
    run(
      () => unlockCardAction(event.id, roundId, unit.id),
      () => toast.success(t("unlockedToast")),
    );
  const nineProps = {
    texts,
    saved,
    pars,
    strokes,
    isLocked: lock !== null,
    onChange: (index: number, text: string) => setTexts((current) => current.with(index, text)),
  };
  const total = strokes.reduce<number>((sum, value) => sum + (value ?? 0), 0);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <Button asChild variant="ghost">
          <Link href={listPath}>
            <ArrowLeft data-icon="inline-start" />
            {t("backToCards")}
          </Link>
        </Button>
        <PageHeader
          title={unit.name}
          description={[
            event.name,
            card.start && t("flight", { name: getGroupName(card.start) }),
            unit.isTeam && unit.members.join(", "),
          ]
            .filter(Boolean)
            .join(" · ")}
        />
      </div>
      <p>{t(lock ? "lockedHelp" : "cardHelp")}</p>

      <div className="grid gap-6 md:grid-cols-2">
        <NineHoles title={t("out")} from={0} to={HALF} {...nineProps} />
        <NineHoles title={t("in")} from={HALF} to={HOLE_COUNT} {...nineProps} />
      </div>
      <p className="bg-muted flex justify-between rounded-lg px-4 py-3 text-xl font-semibold">
        {t("total")}
        <strong>{total}</strong>
      </p>

      <div className="bg-popover sticky bottom-4 z-40 flex flex-col gap-3 rounded-xl border p-3 shadow-lg">
        {lock ? (
          <>
            <p className="flex items-start gap-2">
              <Lock aria-hidden className="mt-0.5 size-5 shrink-0" />
              {t("lockedBy", {
                name: lock.by ?? "–",
                time: format.dateTime(lock.at, { dateStyle: "medium", timeStyle: "short" }),
              })}
            </p>
            {hasWinners ? (
              <p className="text-muted-foreground">{t("errors.hasWinners")}</p>
            ) : (
              <SubmitButton type="button" variant="outline" pending={pending} onClick={onUnlock}>
                {!pending && <LockOpen data-icon="inline-start" />}
                {t("unlock")}
              </SubmitButton>
            )}
          </>
        ) : (
          <SubmitButton type="button" size="lg" pending={pending} onClick={onLock}>
            {!pending && <Lock data-icon="inline-start" />}
            {t(isChanged ? "saveAndLock" : "lock")}
          </SubmitButton>
        )}
      </div>
    </div>
  );
}
