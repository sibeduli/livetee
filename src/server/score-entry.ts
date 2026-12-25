import { and, asc, eq } from "drizzle-orm";

import { HOLE_COUNT } from "@/lib/course/schema";
import { DEFAULT_PAR, type ScoreEntry } from "@/lib/score/schema";

import { writeTransaction } from "./accounts";
import { getTimeZone } from "./course";
import { db } from "./db";
import { lockedCard, playingGroup, round, score, tournament, tournamentHole } from "./db/schema";
import { getGroups } from "./groups";
import { listTournaments } from "./tournaments";

const isRunning = (tournamentId: string) =>
  db.select().from(tournament).where(eq(tournament.id, tournamentId)).get()?.status === "running";

export const listRunningTournaments = () => listTournaments().filter((event) => event.status === "running");

export const listScores = (roundId: string) =>
  db
    .select()
    .from(score)
    .where(eq(score.roundId, roundId))
    .all()
    .flatMap(({ playerId, teamId, hole, strokes }) => {
      const unitId = teamId ?? playerId;
      return unitId ? { unitId, hole, strokes } : [];
    });

/** The round of today when no round is chosen, so scorers do not have to look for it. */
async function findTodayRound(tournamentId: string) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: await getTimeZone() }).format(new Date());
  return db
    .select({ id: round.id })
    .from(round)
    .where(and(eq(round.tournamentId, tournamentId), eq(round.date, today)))
    .orderBy(asc(round.startTime))
    .get()?.id;
}

export async function getScoreRound(tournamentId: string, roundId?: string) {
  if (!isRunning(tournamentId)) return null;
  const data = getGroups(tournamentId, roundId ?? (await findTodayRound(tournamentId)));
  if (!data) return null;

  const done = new Set(listScores(data.roundId).map(({ unitId, hole }) => `${unitId}:${hole}`));
  return {
    event: data.event,
    rounds: data.rounds,
    roundId: data.roundId,
    waitingCount: data.waiting.length,
    groups: data.groups
      .filter((group) => group.units.length > 0)
      .map((group) => ({
        ...group,
        holesDone: Array.from({ length: HOLE_COUNT }, (_, index) => index + 1).filter((hole) =>
          group.units.every((unit) => done.has(`${unit.id}:${hole}`)),
        ).length,
      })),
  };
}

export type ScoreRound = NonNullable<Awaited<ReturnType<typeof getScoreRound>>>;

/** The pars that were copied when the event started, in hole order. */
export function getPars(tournamentId: string) {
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

const listLockedIds = (roundId: string) =>
  db
    .select({ playerId: lockedCard.playerId, teamId: lockedCard.teamId })
    .from(lockedCard)
    .where(eq(lockedCard.roundId, roundId))
    .all()
    .map(({ playerId, teamId }) => teamId ?? playerId);

export function getScoreSheet(tournamentId: string, groupId: string) {
  if (!isRunning(tournamentId)) return null;
  const saved = db.select().from(playingGroup).where(eq(playingGroup.id, groupId)).get();
  const data = saved && getGroups(tournamentId, saved.roundId);
  const group = data?.groups.find((item) => item.id === groupId);
  if (!data || !group || group.units.length === 0) return null;

  const lockedIds = listLockedIds(data.roundId);
  return {
    event: data.event,
    roundId: data.roundId,
    group,
    pars: getPars(tournamentId),
    lockedIds: group.units.map((unit) => unit.id).filter((id) => lockedIds.includes(id)),
    scores: listScores(data.roundId).filter(({ unitId }) => group.units.some((unit) => unit.id === unitId)),
  };
}

export type ScoreSheetData = NonNullable<ReturnType<typeof getScoreSheet>>;

/** Saves all entries or none. The last person who saves a hole wins. */
export function saveScores(tournamentId: string, groupId: string, entries: ScoreEntry[], enteredBy: string) {
  return writeTransaction((tx) => {
    const sheet = getScoreSheet(tournamentId, groupId);
    if (!sheet) return false;
    const { roundId, group } = sheet;
    const units = new Map(group.units.map((unit) => [unit.id, unit]));
    if (entries.some(({ unitId }) => !units.has(unitId) || sheet.lockedIds.includes(unitId))) return false;

    for (const { unitId, hole, strokes } of entries) {
      const isTeam = units.get(unitId)?.isTeam;
      const owner = isTeam ? score.teamId : score.playerId;
      if (strokes === null) {
        tx.delete(score)
          .where(and(eq(score.roundId, roundId), eq(owner, unitId), eq(score.hole, hole)))
          .run();
        continue;
      }
      const values = { strokes, enteredBy, enteredAt: new Date() };
      tx.insert(score)
        .values({ roundId, hole, ...(isTeam ? { teamId: unitId } : { playerId: unitId }), ...values })
        .onConflictDoUpdate({ target: [score.roundId, owner, score.hole], set: values })
        .run();
    }
    return true;
  });
}
