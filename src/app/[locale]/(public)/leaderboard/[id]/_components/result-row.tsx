import { cn } from "cn";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import type { Ranked } from "@/lib/leaderboard/rank";
import { formatHandicap } from "@/lib/player/schema";
import { formatToPar } from "@/lib/score/schema";
import type { LeaderboardRow } from "@/server/leaderboard";

/** Phones show the numbers below the name, wider screens show them in columns. */
export const getRowClass = (hasNet: boolean) =>
  cn(
    "grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-x-3 px-3 py-3 @xl:px-4",
    hasNet ? "@xl:grid-cols-[3rem_minmax(0,1fr)_16.5rem]" : "@xl:grid-cols-[3rem_minmax(0,1fr)_11rem]",
  );

export const getNumbersClass = (hasNet: boolean) => cn("grid gap-x-2", hasNet ? "grid-cols-3" : "grid-cols-2");

interface ResultRowProps extends Ranked<LeaderboardRow> {
  tournamentId: string;
  divisionName: string | null;
  hasNet: boolean;
  roundCount: number;
  isFinished: boolean;
}

export function ResultRow({
  tournamentId,
  row,
  position,
  divisionName,
  hasNet,
  roundCount,
  isFinished,
}: ResultRowProps) {
  const t = useTranslations("Leaderboard");
  const { result } = row;
  const hasStarted = result.holesPlayed > 0;

  const getNote = () => {
    if (!hasStarted) return t(isFinished ? "didNotPlay" : "notStarted");
    if (isFinished && result.roundsCompleted < roundCount) return t("notComplete");
    return roundCount > 1 && t("round", { round: result.currentRound });
  };
  const details = [
    row.members.join(", "),
    divisionName && t("divisionName", { name: divisionName }),
    result.net && t("handicap", { handicap: result.net.handicaps.map(formatHandicap).join(", ") }),
    getNote(),
  ].filter(Boolean);
  const numbers = [
    { label: t("thru"), value: hasStarted ? result.currentHoles : null },
    { label: t("gross"), value: hasStarted ? result.strokes : null, extra: formatToPar(result.toPar) },
    ...(hasNet ? [{ label: t("net"), value: result.net?.strokes ?? null }] : []),
  ];

  return (
    <li className="border-b last:border-b-0">
      <Link
        prefetch={false}
        href={`/leaderboard/${tournamentId}/${row.id}`}
        className={cn(getRowClass(hasNet), "hover:bg-muted focus-visible:ring-ring outline-none focus-visible:ring-2")}
      >
        <span className="text-lg font-semibold tabular-nums">
          {position ? `${position.isTied ? "T" : ""}${position.place}` : "–"}
        </span>
        <div className="min-w-0 wrap-anywhere">
          <p className="text-lg leading-snug font-medium">{row.name}</p>
          {details.length > 0 && <p className="text-muted-foreground">{details.join(" · ")}</p>}
        </div>
        <dl className={cn(getNumbersClass(hasNet), "col-start-2 mt-2 @xl:col-start-3 @xl:mt-0 @xl:text-right")}>
          {numbers.map(({ label, value, extra }) => (
            <div key={label}>
              <dt className="text-muted-foreground text-sm @xl:sr-only">{label}</dt>
              <dd className="text-xl leading-tight font-semibold tabular-nums @xl:text-2xl">
                {value ?? "–"}
                {value !== null && extra && (
                  <span className="text-muted-foreground block text-sm font-normal">{extra}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </Link>
    </li>
  );
}
