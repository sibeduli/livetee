import { useState, useTransition } from "react";

import { Scale } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { SelectInput } from "@/components/select-input";
import { SettingsCard } from "@/components/settings-card";
import { SubmitButton } from "@/components/submit-button";
import { FieldGroup } from "@/components/ui/field";
import { useAwardTitle } from "@/hooks/use-award-title";
import type { AwardGroup } from "@/lib/leaderboard/awards";
import type { WinnersData } from "@/server/winners";

import { confirmWinnersAction } from "../actions";
import { newSpecial, type Special, SpecialAwards } from "./special-awards";

interface WinnersFormProps extends Pick<WinnersData, "event" | "groups" | "units"> {
  isReady: boolean;
}

const getKey = ({ category, title }: AwardGroup, place: number) => `${category}:${title}:${place}`;

export function WinnersForm({ event, groups, units, isReady }: WinnersFormProps) {
  const t = useTranslations("Awards");
  const getTitle = useAwardTitle();
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [specials, setSpecials] = useState<Special[]>([
    { ...newSpecial(), title: t("nearestToPin") },
    { ...newSpecial(), title: t("longestDrive") },
  ]);
  const [pending, startTransition] = useTransition();
  const getChosen = (group: AwardGroup, { place, suggestedId }: AwardGroup["places"][number]) =>
    chosen[getKey(group, place)] ?? suggestedId ?? "";

  const onConfirm = () =>
    startTransition(async () => {
      const awards = [
        ...groups.flatMap((group) =>
          group.places.map((item) => ({
            category: group.category,
            title: group.title,
            place: item.place,
            unitId: getChosen(group, item),
          })),
        ),
        ...specials
          .filter((special) => special.unitId !== "")
          .map(({ title, unitId }) => ({ category: "special" as const, title, place: 1, unitId })),
      ];
      const error = await confirmWinnersAction(event.id, awards).catch(() => "failed" as const);
      if (error) toast.error(t(`errors.${error}`));
      else toast.success(t("confirmed"));
    });

  return (
    <>
      {groups.map((group) => (
        <SettingsCard key={getKey(group, 0)} title={getTitle(group)} description={t(`help.${group.category}`)}>
          <FieldGroup>
            {group.places.map((item) => (
              <div key={item.place} className="flex flex-col gap-2">
                <SelectInput
                  id={getKey(group, item.place)}
                  label={t("place", { place: item.place })}
                  placeholder={t("choose")}
                  value={getChosen(group, item)}
                  options={group.candidates.map(({ id, name, score }) => ({ value: id, label: `${name} (${score})` }))}
                  onChange={(unitId) => setChosen((current) => ({ ...current, [getKey(group, item.place)]: unitId }))}
                />
                {item.tiedNames.length > 0 && (
                  <p className="text-warning flex items-start gap-2">
                    <Scale aria-hidden className="mt-0.5 size-5 shrink-0" />
                    {t(`ties.${item.suggestedId || event.tieBreak === "playoff" ? event.tieBreak : "undecided"}`, {
                      names: item.tiedNames.join(", "),
                    })}
                  </p>
                )}
              </div>
            ))}
          </FieldGroup>
        </SettingsCard>
      ))}
      <SpecialAwards specials={specials} units={units} onChange={setSpecials} />
      <div className="bg-popover sticky bottom-4 z-40 flex flex-col gap-2 rounded-xl border p-3 shadow-lg">
        <SubmitButton type="button" size="lg" pending={pending} disabled={pending || !isReady} onClick={onConfirm}>
          {t("confirm")}
        </SubmitButton>
      </div>
    </>
  );
}
