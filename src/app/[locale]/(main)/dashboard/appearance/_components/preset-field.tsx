import { cn } from "cn";
import { useTranslations } from "next-intl";

import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { PRESET_IDS, type PresetId } from "@/lib/appearance/settings";

const SAMPLE_STYLES: Record<PresetId, { box: string; text: string; line: string }> = {
  standard: { box: "gap-2", text: "text-2xl", line: "h-2 bg-muted-foreground/40" },
  readable: { box: "gap-3.5", text: "text-4xl font-semibold", line: "h-2.5 bg-foreground" },
  compact: { box: "gap-1", text: "text-2xl", line: "h-2 bg-muted-foreground/40" },
};

function PresetSample({ preset }: { preset: PresetId }) {
  const { box, text, line } = SAMPLE_STYLES[preset];

  return (
    <div aria-hidden className={cn("bg-background flex h-36 flex-col justify-center rounded-md border p-4", box)}>
      <span className={cn("leading-none", text)}>Aa</span>
      <span className={cn("w-full rounded-full", line)} />
      <span className={cn("w-4/5 rounded-full", line)} />
      <span className="bg-primary h-4 w-2/5 rounded-full" />
    </div>
  );
}

export function PresetField({ value, onChange }: { value?: PresetId; onChange: (preset: PresetId) => void }) {
  const t = useTranslations("Appearance");

  return (
    <RadioGroup
      aria-label={t("presetTitle")}
      value={value ?? ""}
      onValueChange={(preset) => onChange(preset as PresetId)}
      className="gap-4 @2xl:grid-cols-3"
    >
      {PRESET_IDS.map((preset) => (
        <FieldLabel key={preset} htmlFor={`preset-${preset}`} className="cursor-pointer">
          <Field className="h-full gap-3">
            <PresetSample preset={preset} />
            <div className="flex items-start gap-3">
              <RadioGroupItem id={`preset-${preset}`} value={preset} aria-describedby={`preset-${preset}-help`} />
              <FieldContent>
                <FieldTitle className="text-base">{t(`presets.${preset}.name`)}</FieldTitle>
                <FieldDescription id={`preset-${preset}-help`}>{t(`presets.${preset}.description`)}</FieldDescription>
              </FieldContent>
            </div>
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
  );
}
