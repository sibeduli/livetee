import { useTranslations } from "next-intl";

import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatToPar, getResult } from "@/lib/score/schema";

interface NineScoresProps {
  title: string;
  /** Positions in the lists below, counted from 0. */
  from: number;
  to: number;
  pars: number[];
  strokes: (number | null)[];
}

const sum = (values: (number | null)[]) => values.reduce<number>((total, value) => total + (value ?? 0), 0);

export function NineScores({ title, from, to, pars, strokes }: NineScoresProps) {
  const t = useTranslations("Scorecard");
  const holes = Array.from({ length: to - from }, (_, index) => from + index + 1);
  const tScores = useTranslations("Scores");

  const getResultText = (value: number, par: number) => {
    const result = getResult(value, par);
    return result ? tScores(`results.${result}`) : formatToPar(value - par);
  };

  return (
    <div className="bg-card overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("hole")}</TableHead>
            <TableHead className="text-center">{t("par")}</TableHead>
            <TableHead className="text-right">{t("score")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {holes.map((hole) => {
            const par = pars[hole - 1];
            const value = strokes[hole - 1];
            return (
              <TableRow key={hole}>
                <TableCell className="font-medium">{hole}</TableCell>
                <TableCell className="text-center">{par}</TableCell>
                <TableCell className="text-right whitespace-normal">
                  {value !== null && (
                    <span className="text-muted-foreground mr-3 text-sm">{getResultText(value, par)}</span>
                  )}
                  <strong className="text-lg tabular-nums">{value ?? "–"}</strong>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell className="font-semibold">{title}</TableCell>
            <TableCell className="text-center">{sum(pars.slice(from, to))}</TableCell>
            <TableCell className="text-right text-lg font-semibold">{sum(strokes.slice(from, to))}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}
