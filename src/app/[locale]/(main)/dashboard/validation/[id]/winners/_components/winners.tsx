"use client";

import { useState } from "react";

import { ArrowLeft, CircleAlert, CircleCheck, Undo2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { WinnerList } from "@/components/winner-list";
import { Link } from "@/i18n/navigation";
import type { WinnersData } from "@/server/winners";

import { cancelWinnersAction } from "../actions";
import { WinnersForm } from "./winners-form";

export function Winners(data: WinnersData) {
  const { event, groups, units, saved, decision, unlockedCount, unfinishedCount } = data;
  const t = useTranslations("Awards");
  const format = useFormatter();
  const [isCancelling, setIsCancelling] = useState(false);
  const names = new Map(units.map((unit) => [unit.id, unit.name]));
  const problems = [
    !event.isFinished && t("errors.notFinished"),
    unlockedCount > 0 && t("unlocked", { count: unlockedCount }),
    groups.length === 0 && t("nobody"),
  ].filter((problem) => problem !== false);

  const onCancel = async () => {
    const error = await cancelWinnersAction(event.id).catch(() => "failed" as const);
    setIsCancelling(false);
    if (error) toast.error(t(`errors.${error}`));
    else toast.success(t("cancelled"));
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <Button asChild variant="ghost">
          <Link href={`/dashboard/validation/${event.id}`}>
            <ArrowLeft data-icon="inline-start" />
            {t("back")}
          </Link>
        </Button>
        <PageHeader title={`${t("title")}: ${event.name}`} description={t("description")} />
      </div>

      {decision ? (
        <>
          <p className="flex items-start gap-2">
            <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
            {t("confirmedBy", {
              name: decision.by ?? "–",
              time: format.dateTime(decision.at, { dateStyle: "medium", timeStyle: "short" }),
            })}
          </p>
          <WinnerList winners={saved.map(({ unitId, ...award }) => ({ ...award, name: names.get(unitId) ?? "" }))} />
          <Button variant="outline" className="self-start" onClick={() => setIsCancelling(true)}>
            <Undo2 data-icon="inline-start" />
            {t("cancel")}
          </Button>
        </>
      ) : (
        <>
          {problems.length > 0 && (
            <div className="bg-card rounded-xl border p-4">
              <p className="text-warning flex items-center gap-2 font-semibold">
                <CircleAlert aria-hidden className="size-5 shrink-0" />
                {t("notReady")}
              </p>
              <ul className="mt-2 list-disc pl-7">
                {problems.map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
            </div>
          )}
          {unfinishedCount > 0 && (
            <p className="text-muted-foreground">{t("unfinished", { count: unfinishedCount })}</p>
          )}
          <WinnersForm event={event} groups={groups} units={units} isReady={problems.length === 0} />
        </>
      )}

      {isCancelling && (
        <ConfirmDialog
          title={t("cancelTitle")}
          description={t("cancelDescription")}
          confirmLabel={t("cancel")}
          onConfirm={onCancel}
          onClose={() => setIsCancelling(false)}
        />
      )}
    </div>
  );
}
