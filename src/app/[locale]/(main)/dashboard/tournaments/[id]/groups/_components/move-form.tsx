import { useState, useTransition } from "react";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { SelectInput } from "@/components/select-input";
import { SubmitButton } from "@/components/submit-button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { useGroupName } from "@/hooks/use-group-name";
import { MAX_GROUP_SIZE } from "@/lib/group/schema";
import type { GroupRow, UnitRow } from "@/server/groups";

import { type GroupResult, moveUnitAction, type RoundKey } from "../actions";

interface MoveFormProps {
  unit: UnitRow;
  groups: GroupRow[];
  roundKey: RoundKey;
  onClose: () => void;
}

const countPlayers = (units: UnitRow[]) => units.reduce((total, unit) => total + unit.playerIds.length, 0);

export function MoveForm({ unit, groups, roundKey, onClose }: MoveFormProps) {
  const t = useTranslations("Groups");
  const getGroupName = useGroupName();
  const [groupId, setGroupId] = useState("");
  const [swapId, setSwapId] = useState("");
  const [error, setError] = useState<GroupResult>(null);
  const [pending, startTransition] = useTransition();

  const choices = groups.filter((group) => group.id !== unit.groupId);
  const target = choices.find((group) => group.id === groupId);
  const needsSwap =
    target !== undefined &&
    target.units.length > 0 &&
    countPlayers(target.units) + unit.playerIds.length > MAX_GROUP_SIZE;
  const isReady = target !== undefined && (!needsSwap || swapId !== "");

  const onMove = () =>
    startTransition(async () => {
      if (!target) return;
      const result = await moveUnitAction(roundKey, unit.id, target.id, needsSwap ? swapId : null).catch(
        () => "failed" as const,
      );
      setError(result);
      if (result) return;
      toast.success(t("moved", { name: unit.name, group: getGroupName(target) }));
      onClose();
    });

  return (
    <div className="grid gap-4">
      <DialogHeader className="pr-10">
        <DialogTitle>{t("moveTitle", { name: unit.name })}</DialogTitle>
        <DialogDescription>{t(choices.length ? "moveDescription" : "moveNoGroups")}</DialogDescription>
      </DialogHeader>
      <FieldGroup>
        {choices.length > 0 && (
          <SelectInput
            id="target-group"
            label={t("targetGroup")}
            placeholder={t("choose")}
            value={groupId}
            options={choices.map((group) => ({
              value: group.id,
              label: `${getGroupName(group)} (${t("playerCount", { count: countPlayers(group.units) })})`,
            }))}
            onChange={(id) => {
              setGroupId(id);
              setSwapId("");
              setError(null);
            }}
          />
        )}
        {needsSwap && (
          <SelectInput
            id="swap-unit"
            label={t("swapWith")}
            placeholder={t("choose")}
            description={t(unit.groupId ? "swapHelp" : "swapHelpWaiting", { name: unit.name })}
            value={swapId}
            options={target.units.map(({ id, name }) => ({ value: id, label: name }))}
            onChange={setSwapId}
          />
        )}
        <FieldError>{error && t(`errors.${error}`)}</FieldError>
      </FieldGroup>
      <DialogFooter>
        <SubmitButton type="button" pending={pending} disabled={pending || !isReady} onClick={onMove}>
          {t(needsSwap ? "swap" : "move")}
        </SubmitButton>
      </DialogFooter>
    </div>
  );
}
