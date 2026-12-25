"use client";

import { useState, useTransition } from "react";

import { ArrowLeft, Copy, Plus, Users, WandSparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { RefreshButton } from "@/components/refresh-button";
import { RoundTabs } from "@/components/round-tabs";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useGroupName } from "@/hooks/use-group-name";
import { Link } from "@/i18n/navigation";
import type { GroupRow, GroupsData, UnitRow } from "@/server/groups";

import { copyGroupsAction, deleteGroupAction, type GroupResult, moveUnitAction } from "../actions";
import { GenerateForm } from "./generate-form";
import { GroupCard } from "./group-card";
import { GroupForm } from "./group-form";
import { MoveForm } from "./move-form";
import { WaitingList } from "./waiting-list";

type OpenDialog =
  | { type: "generate" | "copy" }
  | { type: "group"; group: GroupRow | null }
  | { type: "delete"; group: GroupRow }
  | { type: "move"; unit: UnitRow };

export function Groups({ event, rounds, roundId, groups, waiting }: GroupsData) {
  const t = useTranslations("Groups");
  const getGroupName = useGroupName();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [isCopying, startCopying] = useTransition();
  const close = () => setDialog(null);
  const roundKey = { tournamentId: event.id, roundId };
  const hasPlayers = groups.some((group) => group.units.length > 0) || waiting.length > 0;
  const isFirstRound = rounds[0]?.id === roundId;

  const run = async (action: Promise<GroupResult>, message: string) => {
    const error = await action.catch(() => "failed" as const);
    close();
    if (error) toast.error(t(`errors.${error}`));
    else toast.success(message);
  };
  const copy = () => run(copyGroupsAction(roundKey), t("copied"));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <Button asChild variant="ghost">
          <Link href="/dashboard/tournaments">
            <ArrowLeft data-icon="inline-start" />
            {t("back")}
          </Link>
        </Button>
        <div className="flex w-full flex-wrap items-start justify-between gap-4">
          <PageHeader title={`${t("title")}: ${event.name}`} description={t("description")} />
          <RefreshButton />
        </div>
      </div>

      {rounds.length > 1 && (
        <RoundTabs path={`/dashboard/tournaments/${event.id}/groups`} rounds={rounds} roundId={roundId} />
      )}

      {hasPlayers ? (
        <>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setDialog({ type: "generate" })}>
              <WandSparkles data-icon="inline-start" />
              {t("generate")}
            </Button>
            {!isFirstRound && (
              <SubmitButton
                type="button"
                variant="outline"
                pending={isCopying}
                onClick={() => (groups.length ? setDialog({ type: "copy" }) : startCopying(copy))}
              >
                {!isCopying && <Copy data-icon="inline-start" />}
                {t("copy")}
              </SubmitButton>
            )}
            <Button variant="outline" onClick={() => setDialog({ type: "group", group: null })}>
              <Plus data-icon="inline-start" />
              {t("add")}
            </Button>
          </div>

          <WaitingList units={waiting} onMove={(unit) => setDialog({ type: "move", unit })} />

          {groups.length > 0 && (
            <section aria-labelledby="groups-title" className="flex flex-col gap-3">
              <h2 id="groups-title" className="text-lg font-semibold">
                {t("count", { count: groups.length })}
              </h2>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {groups.map((group) => (
                  <GroupCard
                    key={group.id}
                    group={group}
                    onEdit={() => setDialog({ type: "group", group })}
                    onDelete={() => setDialog({ type: "delete", group })}
                    onMove={(unit) => setDialog({ type: "move", unit })}
                    onTakeOut={(unit) =>
                      run(moveUnitAction(roundKey, unit.id, null, null), t("takenOut", { name: unit.name }))
                    }
                  />
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <EmptyState icon={Users} title={t("noPlayersTitle")} description={t("noPlayersDescription")} className="border">
          <Button asChild>
            <Link href={`/dashboard/tournaments/${event.id}/players`}>{t("toPlayers")}</Link>
          </Button>
        </EmptyState>
      )}

      {dialog && dialog.type !== "delete" && dialog.type !== "copy" && (
        <Dialog open onOpenChange={(open) => !open && close()}>
          <DialogContent onInteractOutside={(outside) => outside.preventDefault()}>
            {dialog.type === "generate" && (
              <GenerateForm event={event} roundKey={roundKey} hasGroups={groups.length > 0} onClose={close} />
            )}
            {dialog.type === "group" && (
              <GroupForm
                isShotgun={event.isShotgun}
                startTime={rounds.find((round) => round.id === roundId)?.startTime ?? ""}
                roundKey={roundKey}
                group={dialog.group}
                onClose={close}
              />
            )}
            {dialog.type === "move" && (
              <MoveForm unit={dialog.unit} groups={groups} roundKey={roundKey} onClose={close} />
            )}
          </DialogContent>
        </Dialog>
      )}
      {dialog?.type === "copy" && (
        <ConfirmDialog
          title={t("copyTitle")}
          description={t("replaceWarning")}
          confirmLabel={t("copy")}
          onConfirm={copy}
          onClose={close}
        />
      )}
      {dialog?.type === "delete" && (
        <ConfirmDialog
          title={t("deleteTitle", { name: getGroupName(dialog.group) })}
          description={t("deleteDescription")}
          confirmLabel={t("delete")}
          onConfirm={() =>
            run(deleteGroupAction(roundKey, dialog.group.id), t("deleted", { name: getGroupName(dialog.group) }))
          }
          onClose={close}
        />
      )}
    </div>
  );
}
