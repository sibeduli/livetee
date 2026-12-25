import { useTranslations } from "next-intl";

import { Input } from "@/components/ui/input";

interface NineHolesProps {
  title: string;
  /** Positions in the lists below, counted from 0. */
  from: number;
  to: number;
  texts: string[];
  saved: string[];
  pars: number[];
  strokes: (number | null)[];
  isLocked: boolean;
  onChange: (index: number, text: string) => void;
}

export function NineHoles({ title, from, to, texts, saved, pars, strokes, isLocked, onChange }: NineHolesProps) {
  const t = useTranslations("ScoreCheck");
  const total = strokes.slice(from, to).reduce<number>((sum, value) => sum + (value ?? 0), 0);

  return (
    <section aria-label={title} className="bg-card rounded-xl border">
      <ul>
        {pars.slice(from, to).map((par, offset) => {
          const index = from + offset;
          const hole = index + 1;
          const isWrong = texts[index] !== "" && strokes[index] === null;
          return (
            <li key={hole} className="flex items-center gap-3 border-b px-4 py-1.5">
              <label htmlFor={`hole-${hole}`} className="flex-1">
                <span className="font-medium">{t("hole", { hole })}</span>{" "}
                <span className="text-muted-foreground">{t("par", { par })}</span>
                {!isLocked && saved[index] !== "" && texts[index] !== saved[index] && (
                  <span className="text-warning block text-sm">{t("changedFrom", { strokes: saved[index] })}</span>
                )}
              </label>
              {isLocked ? (
                <output
                  id={`hole-${hole}`}
                  className="flex min-h-11 w-20 items-center justify-center text-lg font-semibold"
                >
                  {texts[index]}
                </output>
              ) : (
                <Input
                  id={`hole-${hole}`}
                  inputMode="numeric"
                  autoComplete="off"
                  value={texts[index]}
                  aria-invalid={isWrong}
                  onChange={(change) => onChange(index, change.target.value)}
                  onFocus={(focus) => focus.target.select()}
                  className="w-20 text-center text-lg font-semibold"
                />
              )}
            </li>
          );
        })}
      </ul>
      <p className="flex justify-between px-4 py-3 font-semibold">
        {title}
        <strong>{total}</strong>
      </p>
    </section>
  );
}
