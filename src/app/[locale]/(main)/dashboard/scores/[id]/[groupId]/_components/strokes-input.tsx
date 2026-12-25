import { Lock, Minus, Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { formatToPar, getResult, MAX_STROKES } from "@/lib/score/schema";
import type { UnitRow } from "@/server/groups";

interface StrokesInputProps {
  unit: UnitRow;
  pars: number[];
  par: number;
  strokes: number | null;
  /** The strokes of all holes, for the total. */
  allStrokes: (number | null)[];
  isLocked: boolean;
  disabled: boolean;
  onChange: (strokes: number | null) => void;
}

export function StrokesInput({
  unit,
  pars,
  par,
  strokes,
  allStrokes,
  isLocked,
  disabled,
  onChange,
}: StrokesInputProps) {
  const t = useTranslations("Scores");
  const played = allStrokes.flatMap((value, index) => (value === null ? [] : { value, par: pars[index] }));
  const total = played.reduce((sum, item) => sum + item.value, 0);
  const toPar = played.reduce((sum, item) => sum + item.value - item.par, 0);
  const result = strokes === null ? null : getResult(strokes, par);
  const plainText = strokes === null ? t("empty") : formatToPar(strokes - par);
  const resultText = result ? t(`results.${result}`) : plainText;

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b p-4 last:border-b-0">
      <div className="min-w-32 flex-1 wrap-anywhere">
        <p className="text-lg font-semibold">{unit.name}</p>
        {unit.isTeam && <p>{unit.members.join(", ")}</p>}
        <p className="text-muted-foreground">
          {played.length > 0 ? t("total", { total, toPar: formatToPar(toPar), count: played.length }) : t("noTotal")}
        </p>
        {isLocked && (
          <p className="flex items-center gap-1.5">
            <Lock aria-hidden className="size-4 shrink-0" />
            {t("locked")}
          </p>
        )}
      </div>
      <fieldset disabled={disabled} className="flex items-center gap-2">
        <legend className="sr-only">{t("strokesOf", { name: unit.name })}</legend>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          aria-label={t("less", { name: unit.name })}
          disabled={strokes === 1}
          onClick={() => onChange(strokes === null ? par : strokes - 1)}
        >
          <Minus />
        </Button>
        <output className="flex w-24 flex-col items-center text-center">
          <span className="text-3xl font-semibold tabular-nums">{strokes ?? "–"}</span>
          <span className="text-muted-foreground text-sm">{resultText}</span>
        </output>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          aria-label={t("more", { name: unit.name })}
          disabled={strokes === MAX_STROKES}
          onClick={() => onChange(strokes === null ? par : strokes + 1)}
        >
          <Plus />
        </Button>
        {strokes !== null && !isLocked && (
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label={t("clear", { name: unit.name })}
            onClick={() => onChange(null)}
          >
            <X />
          </Button>
        )}
      </fieldset>
    </div>
  );
}
