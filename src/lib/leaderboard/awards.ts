import type { AwardCategory, TieBreak } from "@/lib/tournament/options";

import type { Result, RoundCard } from "./calculate";

const PLACES = 3;
const COUNTBACK_HOLES = [9, 6, 3, 1];

export interface Contender {
  id: string;
  name: string;
  divisionId: string | null;
  result: Result;
  /** The card of the last round, used to compare the last holes. */
  lastCard: RoundCard;
}

export interface AwardGroup {
  category: Exclude<AwardCategory, "special">;
  /** The name of the division, or null when it is for everyone. */
  title: string | null;
  candidates: { id: string; name: string; score: number }[];
  places: {
    place: number;
    /** Null when the rule cannot decide, so a person has to. */
    suggestedId: string | null;
    tiedNames: string[];
  }[];
}

interface AwardOptions {
  contenders: Contender[];
  divisions: { id: string; name: string }[];
  hasNet: boolean;
  tieBreak: TieBreak;
}

const getScore = (contender: Contender, isNet: boolean) =>
  isNet ? (contender.result.net?.strokes ?? null) : contender.result.strokes;

const getHandicap = ({ result }: Contender) => result.net?.handicaps.at(-1) ?? null;

/** Below zero when the first one wins, zero when the rule cannot decide. */
function breakTie(first: Contender, second: Contender, isNet: boolean, tieBreak: TieBreak) {
  if (tieBreak === "lowerHandicap") return (getHandicap(first) ?? 0) - (getHandicap(second) ?? 0);
  if (tieBreak !== "lastHoles") return 0;

  for (const count of COUNTBACK_HOLES) {
    // For net, the same share of the handicap is taken off: half of it for the last 9 holes.
    const getLast = (contender: Contender) =>
      contender.lastCard.slice(-count).reduce<number>((total, strokes) => total + (strokes ?? 0), 0) -
      (isNet ? ((getHandicap(contender) ?? 0) * count) / contender.lastCard.length : 0);
    const difference = getLast(first) - getLast(second);
    if (Math.abs(difference) > 0.001) return difference;
  }
  return 0;
}

function makeGroup(
  category: AwardGroup["category"],
  title: string | null,
  contenders: Contender[],
  placeCount: number,
  tieBreak: TieBreak,
): AwardGroup {
  const isNet = category === "net";
  const ranked = contenders
    .flatMap((contender) => {
      const score = getScore(contender, isNet);
      return score === null ? [] : { contender, score };
    })
    .sort(
      (a, b) =>
        a.score - b.score ||
        breakTie(a.contender, b.contender, isNet, tieBreak) ||
        a.contender.name.localeCompare(b.contender.name),
    );

  return {
    category,
    title,
    candidates: ranked.map(({ contender, score }) => ({ id: contender.id, name: contender.name, score })),
    places: ranked.slice(0, placeCount).map(({ contender, score }, index) => {
      const tied = ranked.filter((other) => other.score === score);
      const isUndecided = tied.some(
        (other) => other.contender !== contender && breakTie(other.contender, contender, isNet, tieBreak) === 0,
      );
      return {
        place: index + 1,
        suggestedId: isUndecided && tieBreak !== "shared" ? null : contender.id,
        tiedNames: tied.length > 1 ? tied.map((other) => other.contender.name) : [],
      };
    }),
  };
}

/** Best gross for everyone, then three places per division. Only people who completed every round take part. */
export function getAwardGroups({ contenders, divisions, hasNet, tieBreak }: AwardOptions) {
  const category = hasNet ? "net" : "gross";
  const groups = [makeGroup("bestGross", null, contenders, 1, tieBreak)];
  if (divisions.length === 0) groups.push(makeGroup(category, null, contenders, PLACES, tieBreak));
  for (const { id, name } of divisions) {
    const members = contenders.filter((contender) => contender.divisionId === id);
    groups.push(makeGroup(category, name, members, PLACES, tieBreak));
  }
  return groups.filter((group) => group.places.length > 0);
}
