import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { type Control, useFieldArray } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import type { TimeZoneKey } from "@/lib/course/schema";
import { MAX_ROUNDS, newRound, type TournamentValues } from "@/lib/tournament/schema";

import { ListItem } from "./list-item";

export function RoundsField({ control, timeZone }: { control: Control<TournamentValues>; timeZone: TimeZoneKey }) {
  const t = useTranslations("Tournaments");
  const { fields, append, remove } = useFieldArray({ control, name: "rounds", keyName: "key" });

  return (
    <div className="flex flex-col gap-4">
      {fields.map((field, index) => (
        <ListItem
          key={field.key}
          title={t("round", { number: index + 1 })}
          onRemove={fields.length > 1 ? () => remove(index) : undefined}
        >
          <FormField control={control} name={`rounds.${index}.date`} type="date" label={t("date")} />
          <FormField
            control={control}
            name={`rounds.${index}.startTime`}
            type="time"
            label={t("startTime", { zone: timeZone.toUpperCase() })}
          />
        </ListItem>
      ))}
      {fields.length < MAX_ROUNDS && (
        <Button type="button" variant="outline" className="self-start" onClick={() => append(newRound())}>
          <Plus data-icon="inline-start" />
          {t("addRound")}
        </Button>
      )}
    </div>
  );
}
