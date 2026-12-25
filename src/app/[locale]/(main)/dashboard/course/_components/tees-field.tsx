import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { type Control, useFieldArray } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { type CourseValues, MAX_TEES } from "@/lib/course/schema";

export function TeesField({ control }: { control: Control<CourseValues> }) {
  const t = useTranslations("Course");
  const { fields, append, remove } = useFieldArray({ control, name: "tees" });

  return (
    <div className="flex flex-col gap-4">
      {fields.length === 0 && <p className="text-muted-foreground">{t("noTees")}</p>}
      {fields.map((field, index) => (
        <div key={field.id} className="flex flex-wrap items-end gap-2">
          <div className="min-w-40 flex-1">
            <FormField
              control={control}
              name={`tees.${index}.name`}
              autoComplete="off"
              label={t("teeName", { number: index + 1 })}
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            aria-label={t("removeTee", { number: index + 1 })}
            onClick={() => remove(index)}
          >
            <Trash2 data-icon="inline-start" />
            {t("remove")}
          </Button>
        </div>
      ))}
      {fields.length < MAX_TEES && (
        <Button type="button" variant="outline" className="self-start" onClick={() => append({ name: "" })}>
          <Plus data-icon="inline-start" />
          {t("addTee")}
        </Button>
      )}
    </div>
  );
}
