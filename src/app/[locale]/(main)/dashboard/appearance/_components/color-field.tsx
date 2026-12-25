import { useTranslations } from "next-intl";
import { type Control, useController } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { isReadableOnLight } from "@/lib/appearance/color";
import { type Appearance, isColor, PRIMARY_COLORS } from "@/lib/appearance/settings";

import { ColorWarning } from "./color-warning";
import { DarkColorField } from "./dark-color-field";

const COLOR_NAMES = Object.keys(PRIMARY_COLORS) as (keyof typeof PRIMARY_COLORS)[];

export function ColorField({ control }: { control: Control<Appearance> }) {
  const t = useTranslations("Appearance");
  const { field } = useController({ control, name: "primaryColor" });
  const color = field.value.toLowerCase();
  const { field: darkField } = useController({ control, name: "primaryColorDark" });
  const isNamedColor = Object.values<string>(PRIMARY_COLORS).includes(color);

  return (
    <FieldGroup>
      <Field>
        <FieldTitle className="text-base">{t("color")}</FieldTitle>
        <FieldDescription>{t("colorHelp")}</FieldDescription>
        <RadioGroup
          aria-label={t("color")}
          value={color}
          onValueChange={(value) => {
            field.onChange(value);
            darkField.onChange(null);
          }}
          className="grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-4"
        >
          {COLOR_NAMES.map((name) => (
            <FieldLabel key={name} htmlFor={`color-${name}`} className="cursor-pointer">
              <Field orientation="horizontal" className="min-h-11 items-center">
                <RadioGroupItem id={`color-${name}`} value={PRIMARY_COLORS[name]} />
                <span
                  aria-hidden
                  className="size-6 shrink-0 rounded-full border"
                  style={{ backgroundColor: PRIMARY_COLORS[name] }}
                />
                <span className="font-normal">{t(`colors.${name}`)}</span>
              </Field>
            </FieldLabel>
          ))}
        </RadioGroup>
      </Field>
      <FormField
        control={control}
        name="primaryColor"
        label={t("customColor")}
        description={t("customColorHelp")}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
      />
      {isColor(color) && !isReadableOnLight(color) && <ColorWarning>{t("colorWarning")}</ColorWarning>}
      {(!isNamedColor || darkField.value !== null) && <DarkColorField control={control} lightColor={color} />}
    </FieldGroup>
  );
}
