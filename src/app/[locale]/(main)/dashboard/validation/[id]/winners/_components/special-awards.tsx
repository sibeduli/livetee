import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { SelectInput } from "@/components/select-input";
import { SettingsCard } from "@/components/settings-card";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { WinnersData } from "@/server/winners";

const MAX_SPECIALS = 10;

export interface Special {
  key: string;
  title: string;
  /** Empty until a winner is chosen. */
  unitId: string;
}

export const newSpecial = (): Special => ({ key: crypto.randomUUID(), title: "", unitId: "" });

interface SpecialAwardsProps {
  specials: Special[];
  units: WinnersData["units"];
  onChange: (specials: Special[]) => void;
}

export function SpecialAwards({ specials, units, onChange }: SpecialAwardsProps) {
  const t = useTranslations("Awards");
  const update = (key: string, values: Partial<Special>) =>
    onChange(specials.map((special) => (special.key === key ? { ...special, ...values } : special)));

  return (
    <SettingsCard title={t("specialTitle")} description={t("specialDescription")}>
      <div className="flex flex-col gap-4">
        {specials.map(({ key, title, unitId }) => (
          <div key={key} className="grid gap-4 rounded-lg border p-3 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor={`title-${key}`}>{t("specialName")}</FieldLabel>
              <Input
                id={`title-${key}`}
                autoComplete="off"
                maxLength={60}
                value={title}
                onChange={(change) => update(key, { title: change.target.value })}
              />
            </Field>
            <SelectInput
              id={`unit-${key}`}
              label={t("winner")}
              placeholder={t("choose")}
              value={unitId}
              options={units.map(({ id, name }) => ({ value: id, label: name }))}
              onChange={(next) => update(key, { unitId: next })}
            />
            <Button
              type="button"
              variant="ghost"
              className="justify-self-start"
              aria-label={`${t("remove")}: ${title}`}
              onClick={() => onChange(specials.filter((special) => special.key !== key))}
            >
              <Trash2 data-icon="inline-start" />
              {t("remove")}
            </Button>
          </div>
        ))}
        {specials.length < MAX_SPECIALS && (
          <Button
            type="button"
            variant="outline"
            className="self-start"
            onClick={() => onChange([...specials, newSpecial()])}
          >
            <Plus data-icon="inline-start" />
            {t("addSpecial")}
          </Button>
        )}
      </div>
    </SettingsCard>
  );
}
