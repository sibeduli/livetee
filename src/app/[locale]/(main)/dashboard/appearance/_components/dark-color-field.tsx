import { useTranslations } from "next-intl";
import { type Control, useController } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { Field, FieldDescription, FieldLabel, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { getDarkModeColor, isReadableOnDark } from "@/lib/appearance/color";
import { type Appearance, isColor } from "@/lib/appearance/settings";

import { ColorWarning } from "./color-warning";

const CHOICES = ["automatic", "own"] as const;

export function DarkColorField({ control, lightColor }: { control: Control<Appearance>; lightColor: string }) {
  const t = useTranslations("Appearance");
  const { field } = useController({ control, name: "primaryColorDark" });
  const automaticColor = isColor(lightColor) ? getDarkModeColor(lightColor) : null;
  const isOwn = field.value !== null;

  return (
    <>
      <Field>
        <FieldTitle className="text-base">{t("darkColor")}</FieldTitle>
        <FieldDescription>{t("darkColorHelp")}</FieldDescription>
        <RadioGroup
          aria-label={t("darkColor")}
          value={isOwn ? "own" : "automatic"}
          onValueChange={(choice) => field.onChange(choice === "own" ? (automaticColor ?? lightColor) : null)}
          className="@sm:grid-cols-2"
        >
          {CHOICES.map((choice) => (
            <FieldLabel key={choice} htmlFor={`dark-color-${choice}`} className="cursor-pointer">
              <Field orientation="horizontal" className="min-h-11 items-center">
                <RadioGroupItem id={`dark-color-${choice}`} value={choice} />
                <span className="font-normal">{t(`darkColorOptions.${choice}`)}</span>
                {choice === "automatic" && automaticColor && (
                  <span
                    aria-hidden
                    className="ml-auto size-6 shrink-0 rounded-full border"
                    style={{ backgroundColor: automaticColor }}
                  />
                )}
              </Field>
            </FieldLabel>
          ))}
        </RadioGroup>
      </Field>
      {field.value !== null && (
        <>
          <FormField
            control={control}
            name="primaryColorDark"
            label={t("darkColorCode")}
            description={t("darkColorCodeHelp")}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
          {isColor(field.value) && !isReadableOnDark(field.value) && (
            <ColorWarning>{t("darkColorWarning")}</ColorWarning>
          )}
        </>
      )}
    </>
  );
}
