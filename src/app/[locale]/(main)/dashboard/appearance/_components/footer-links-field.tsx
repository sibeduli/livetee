import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { type Control, useFieldArray } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldTitle } from "@/components/ui/field";
import { type Appearance, MAX_FOOTER_LINKS } from "@/lib/appearance/settings";

export function FooterLinksField({ control }: { control: Control<Appearance> }) {
  const t = useTranslations("Appearance.advanced");
  const { fields, append, remove } = useFieldArray({ control, name: "footerLinks" });

  return (
    <Field>
      <FieldTitle className="text-base">{t("footerLinks")}</FieldTitle>
      <FieldDescription>{t("footerLinksHelp", { max: MAX_FOOTER_LINKS })}</FieldDescription>
      {fields.map((field, index) => (
        <div key={field.id} className="flex flex-col gap-4 rounded-lg border p-3">
          <FormField
            control={control}
            name={`footerLinks.${index}.label`}
            autoComplete="off"
            label={t("linkLabel", { number: index + 1 })}
          />
          <FormField
            control={control}
            name={`footerLinks.${index}.url`}
            type="url"
            autoComplete="off"
            placeholder="https://"
            label={t("linkUrl", { number: index + 1 })}
          />
          <Button type="button" variant="ghost" className="self-start" onClick={() => remove(index)}>
            <Trash2 data-icon="inline-start" />
            {t("linkRemove", { number: index + 1 })}
          </Button>
        </div>
      ))}
      {fields.length < MAX_FOOTER_LINKS && (
        <Button type="button" variant="outline" className="self-start" onClick={() => append({ label: "", url: "" })}>
          <Plus data-icon="inline-start" />
          {t("linkAdd")}
        </Button>
      )}
    </Field>
  );
}
