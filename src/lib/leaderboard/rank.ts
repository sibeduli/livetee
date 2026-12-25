import type { Result } from "./calculate";

interface Rankable {
  name: string;
  result: Result;
}

export interface Ranked<Row> {
  row: Row;
  /** Null while there is no result to rank. */
  position: { place: number; isTied: boolean } | null;
}

export interface RankOptions {
  /** Rank by net when handicaps are used, otherwise by gross. */
  hasNet: boolean;
  isFinished: boolean;
  roundCount: number;
}

/** Once the event is finished, only people who played every round have a position. */
function getValue({ result }: Rankable, { hasNet, isFinished, roundCount }: RankOptions) {
  if (isFinished && result.roundsCompleted < roundCount) return null;
  if (hasNet) return result.net?.toPar ?? null;
  return result.holesPlayed > 0 ? result.toPar : null;
}

/** People without a position: those who are playing first, by gross, then those who have not started. */
function compareUnranked(a: Rankable, b: Rankable) {
  const hasStarted = (row: Rankable) => Number(row.result.holesPlayed > 0);
  return hasStarted(b) - hasStarted(a) || a.result.toPar - b.result.toPar || a.name.localeCompare(b.name);
}

/** The only place where the order is decided. Tied results share a position: T4, T4, T4, then 7. */
export function rankRows<Row extends Rankable>(rows: Row[], options: RankOptions) {
  const valued = rows
    .map((row) => ({ row, value: getValue(row, options) }))
    .sort((a, b) => {
      if (a.value === null && b.value === null) return compareUnranked(a.row, b.row);
      if (a.value === null) return 1;
      if (b.value === null) return -1;
      return a.value - b.value || a.row.name.localeCompare(b.row.name);
    });

  return valued.map(({ row, value }): Ranked<Row> => {
    if (value === null) return { row, position: null };
    const place = valued.findIndex((other) => other.value === value) + 1;
    return { row, position: { place, isTied: valued.filter((other) => other.value === value).length > 1 } };
  });
}
