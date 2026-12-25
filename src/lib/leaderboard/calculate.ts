import type { Scoring } from "@/lib/tournament/options";

/** Strokes per hole of one round, in hole order. Null when a hole is not played yet. */
export type RoundCard = (number | null)[];

export interface Result {
  strokes: number;
  toPar: number;
  holesPlayed: number;
  roundsCompleted: number;
  /** The last round with a score, counted from 1, and the holes played in it. */
  currentRound: number;
  currentHoles: number;
  /** Only complete rounds count. Null while there are none, or when the handicap is not known. */
  net: { strokes: number; toPar: number; handicaps: number[] } | null;
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const isComplete = (card: RoundCard) => card.every((strokes) => strokes !== null);
const countPlayed = (card: RoundCard) => card.filter((strokes) => strokes !== null).length;

/** System 36: par or better gives 2 points, bogey 1, anything higher 0. The handicap is 36 minus the points. */
export function getSystem36Handicap(card: RoundCard, pars: number[]) {
  const points = card.map((strokes, index) => {
    if (strokes === null) return 0;
    return Math.max(0, Math.min(2, 2 - (strokes - pars[index])));
  });
  return 36 - sum(points);
}

export function calculateResult(cards: RoundCard[], pars: number[], scoring: Scoring, handicap: number | null): Result {
  const strokes = sum(cards.flat().map((value) => value ?? 0));
  const playedPar = sum(cards.flatMap((card) => card.map((value, index) => (value === null ? 0 : pars[index]))));
  const complete = cards.filter(isComplete);
  const current = cards.findLastIndex((card) => countPlayed(card) > 0);

  const handicaps = complete.flatMap((card) => {
    if (scoring === "system36") return getSystem36Handicap(card, pars);
    return handicap === null ? [] : Math.round(handicap);
  });
  const netStrokes = sum(complete.flat().map((value) => value ?? 0)) - sum(handicaps);

  return {
    strokes,
    toPar: strokes - playedPar,
    holesPlayed: sum(cards.map(countPlayed)),
    roundsCompleted: complete.length,
    currentRound: current + 1,
    currentHoles: current < 0 ? 0 : countPlayed(cards[current]),
    net:
      handicaps.length > 0 ? { strokes: netStrokes, toPar: netStrokes - complete.length * sum(pars), handicaps } : null,
  };
}
