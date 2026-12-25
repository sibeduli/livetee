import { asc, eq, inArray } from "drizzle-orm";

import { HOLE_COUNT } from "@/lib/course/schema";
import { calculateResult, type RoundCard } from "@/lib/leaderboard/calculate";
import { DEFAULT_PAR } from "@/lib/score/schema";

import { db } from "./db";
import { division, round, score, tournament, tournamentHole } from "./db/schema";
import { getUnits } from "./groups";
import { findDivision, getPlayers } from "./players";
import { listTournaments } from "./tournaments";

/** Many spectators share one calculation, so the server stays quick on a busy day. */
const CACHE_TIME = 10_000;
const cache = new Map<string, { at: number; data: ReturnType<typeof buildLeaderboard> }>();

/** Drafts are never public. */
export const listPublicTournaments = () => listTournaments().filter((event) => event.status !== "draft");

function getPars(tournamentId: string) {
  const pars = new Map(
    db
      .select()
      .from(tournamentHole)
      .where(eq(tournamentHole.tournamentId, tournamentId))
      .all()
      .map((row) => [row.number, row.par]),
  );
  return Array.from({ length: HOLE_COUNT }, (_, index) => pars.get(index + 1) ?? DEFAULT_PAR);
}

/** One card per round for every player or team that has scores. */
function getCards(roundIds: string[]) {
  const cards = new Map<string, RoundCard[]>();
  for (const { roundId, teamId, playerId, hole, strokes } of db
    .select()
    .from(score)
    .where(inArray(score.roundId, roundIds))
    .all()) {
    const unitId = teamId ?? playerId;
    if (!unitId) continue;
    const unitCards = cards.get(unitId) ?? roundIds.map((): RoundCard => Array(HOLE_COUNT).fill(null));
    unitCards[roundIds.indexOf(roundId)][hole - 1] = strokes;
    cards.set(unitId, unitCards);
  }
  return cards;
}

function buildLeaderboard(event: typeof tournament.$inferSelect) {
  const data = getPlayers(event.id);
  if (!data) return null;
  const roundIds = db
    .select({ id: round.id })
    .from(round)
    .where(eq(round.tournamentId, event.id))
    .orderBy(asc(round.date), asc(round.startTime))
    .all()
    .map((row) => row.id);
  const divisions = db.select().from(division).where(eq(division.tournamentId, event.id)).all();
  const pars = getPars(event.id);
  const cards = getCards(roundIds);
  const isScramble = event.playType === "scramble";

  const rows = getUnits(data).map((unit) => {
    // A team has no handicap of its own, so a scramble only has gross scores.
    const result = calculateResult(cards.get(unit.id) ?? [], pars, event.scoring, isScramble ? null : unit.handicap);
    const handicaps = result.net?.handicaps ?? [];
    const average = handicaps.length ? handicaps.reduce((total, value) => total + value, 0) / handicaps.length : null;
    const isDivisionLater = event.divisionMethod === "system36" && !isScramble;
    return {
      id: unit.id,
      name: unit.name,
      members: unit.isTeam ? unit.members : [],
      hasHandicap: unit.handicap !== null,
      divisionId: unit.divisionId ?? (isDivisionLater ? findDivision(divisions, average)?.id : undefined) ?? null,
      result,
    };
  });

  return {
    roundCount: roundIds.length,
    // Without any handicap there is nothing to take off, so the event is ranked by gross.
    hasNet: !isScramble && (event.scoring === "system36" || rows.some((row) => row.hasHandicap)),
    isSystem36: event.scoring === "system36",
    divisions: data.divisions,
    rows,
    updatedAt: new Date(),
  };
}

export function getLeaderboard(id: string) {
  // The status is read every time, so a draft disappears from the public page at once.
  const event = db.select().from(tournament).where(eq(tournament.id, id)).get();
  if (!event || event.status === "draft") return null;

  const cached = cache.get(id);
  const isFresh = cached && Date.now() - cached.at < CACHE_TIME;
  const data = isFresh ? cached.data : buildLeaderboard(event);
  if (!isFresh) cache.set(id, { at: Date.now(), data });
  return data && { ...data, name: event.name, status: event.status };
}

export type LeaderboardData = NonNullable<ReturnType<typeof getLeaderboard>>;
export type LeaderboardRow = LeaderboardData["rows"][number];
