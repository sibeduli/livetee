import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { type Control, useFieldArray } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { MAX_DIVISIONS, newDivision, type TournamentValues } from "@/lib/tournament/schema";

import { ListItem } from "./list-item";

export function DivisionsField({ control }: { control: Control<TournamentValues> }) {
  const t = useTranslations("Tournaments");
  const { fields, append, remove } = useFieldArray({ control, name: "divisions", keyName: "key" });

  return (
    <div className="flex flex-col gap-4">
      {fields.length === 0 && <p className="text-muted-foreground">{t("noDivisions")}</p>}
      {fields.map((field, index) => (
        <ListItem key={field.key} title={t("division", { number: index + 1 })} onRemove={() => remove(index)}>
          <div className="@md:col-span-2">
            <FormField
              control={control}
              name={`divisions.${index}.name`}
              autoComplete="off"
              label={t("divisionName")}
            />
          </div>
          <FormField
            control={control}
            name={`divisions.${index}.minHandicap`}
            inputMode="numeric"
            autoComplete="off"
            label={t("minHandicap")}
          />
          <FormField
            control={control}
            name={`divisions.${index}.maxHandicap`}
            inputMode="numeric"
            autoComplete="off"
            label={t("maxHandicap")}
          />
        </ListItem>
      ))}
      {fields.length < MAX_DIVISIONS && (
        <Button type="button" variant="outline" className="self-start" onClick={() => append(newDivision())}>
          <Plus data-icon="inline-start" />
          {t("addDivision")}
        </Button>
      )}
    </div>
  );
}
