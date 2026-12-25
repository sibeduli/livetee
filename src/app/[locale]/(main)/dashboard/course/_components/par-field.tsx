import { useTranslations } from "next-intl";
import { type Control, useController } from "react-hook-form";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { type CourseValues, PAR_VALUES } from "@/lib/course/schema";

export function ParField({ control, index }: { control: Control<CourseValues>; index: number }) {
  const t = useTranslations("Course");
  const { field } = useController({ control, name: `holes.${index}.par` });
  const hole = t("hole", { number: index + 1 });

  return (
    <div className="flex items-center justify-between gap-3 px-3">
      <span aria-hidden className="font-medium">
        {hole}
      </span>
      <ToggleGroup
        type="single"
        variant="outline"
        aria-label={`${hole}, ${t("par")}`}
        value={field.value}
        onValueChange={(par) => par && field.onChange(par)}
      >
        {PAR_VALUES.map((par) => (
          <ToggleGroupItem key={par} value={par}>
            {par}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
