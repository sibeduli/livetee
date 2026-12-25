import { asc, eq, inArray } from "drizzle-orm";

import { type AwardGroup, getAwardGroups } from "@/lib/leaderboard/awards";
import type { AwardCategory } from "@/lib/tournament/options";

import { writeTransaction } from "./accounts";
import { db } from "./db";
import { award, lockedCard, player, round, team, tournament, user } from "./db/schema";
import { getUnits } from "./groups";
import { buildLeaderboard, getCards } from "./leaderboard";
import { getPlayers } from "./players";

export type WinnersError = "notFound" | "notFinished" | "notLocked" | "incomplete" | "duplicate";

export interface AwardInput {
  category: AwardCategory;
  title: string | null;
  place: number;
  unitId: string;
}

const listAwards = (tournamentId: string) =>
  db
    .select({ award, by: user.name })
    .from(award)
    .leftJoin(user, eq(user.id, award.decidedBy))
    .where(eq(award.tournamentId, tournamentId))
    .orderBy(asc(award.id))
    .all();

export function getWinners(tournamentId: string) {
  const event = db.select().from(tournament).where(eq(tournament.id, tournamentId)).get();
  if (!event || (event.status !== "running" && event.status !== "finished")) return null;
  const data = buildLeaderboard(event);
  const players = getPlayers(tournamentId);
  if (!data || !players) return null;

  const roundIds = db
    .select({ id: round.id })
    .from(round)
    .where(eq(round.tournamentId, tournamentId))
    .orderBy(asc(round.date), asc(round.startTime))
    .all()
    .map((row) => row.id);
  const cards = getCards(roundIds);
  const contenders = data.rows
    .filter((row) => row.result.roundsCompleted === data.roundCount)
    .map((row) => ({ ...row, lastCard: cards.get(row.id)?.at(-1) ?? [] }));

  const locks = new Set(
    db
      .select()
      .from(lockedCard)
      .where(inArray(lockedCard.roundId, roundIds))
      .all()
      .map(({ roundId, playerId, teamId }) => `${roundId}:${teamId ?? playerId}`),
  );
  const unlockedCount = contenders.flatMap(({ id }) =>
    roundIds.filter((roundId) => !locks.has(`${roundId}:${id}`)),
  ).length;
  const saved = listAwards(tournamentId);

  return {
    event: { id: event.id, name: event.name, isFinished: event.status === "finished", tieBreak: event.tieBreak },
    groups: getAwardGroups({ contenders, divisions: data.divisions, hasNet: data.hasNet, tieBreak: event.tieBreak }),
    units: getUnits(players)
      .map(({ id, name, isTeam }) => ({ id, name, isTeam }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    unlockedCount,
    unfinishedCount: data.rows.length - contenders.length,
    saved: saved.map(({ award: { category, title, place, playerId, teamId } }) => ({
      category,
      title,
      place,
      unitId: teamId ?? playerId ?? "",
    })) satisfies AwardInput[],
    decision: saved[0] ? { by: saved[0].by, at: saved[0].award.decidedAt } : null,
  };
}

export type WinnersData = NonNullable<ReturnType<typeof getWinners>>;

/** Every place that somebody earned needs a winner from that group, and nobody can win twice in one group. */
function checkGroup(group: AwardGroup, awards: AwardInput[]): WinnersError | null {
  const chosen = awards.filter((item) => item.category === group.category && item.title === group.title);
  const isComplete =
    chosen.length === group.places.length &&
    group.places.every(({ place }) => chosen.some((item) => item.place === place)) &&
    chosen.every((item) => group.candidates.some((candidate) => candidate.id === item.unitId));
  if (!isComplete) return "incomplete";
  return new Set(chosen.map((item) => item.unitId)).size < chosen.length ? "duplicate" : null;
}

export function confirmWinners(tournamentId: string, awards: AwardInput[], userId: string) {
  return writeTransaction((tx): WinnersError | null => {
    const data = getWinners(tournamentId);
    if (!data || data.decision) return "notFound";
    if (!data.event.isFinished) return "notFinished";
    if (data.unlockedCount > 0) return "notLocked";

    for (const group of data.groups) {
      const error = checkGroup(group, awards);
      if (error) return error;
    }
    const units = new Map(data.units.map((unit) => [unit.id, unit]));
    const isKnown = ({ category, title, unitId }: AwardInput) =>
      units.has(unitId) &&
      (category === "special" || data.groups.some((group) => group.category === category && group.title === title));
    if (awards.length === 0 || !awards.every(isKnown)) return "incomplete";

    const decidedAt = new Date();
    tx.insert(award)
      .values(
        awards.map(({ unitId, ...values }) => ({
          ...values,
          tournamentId,
          ...(units.get(unitId)?.isTeam ? { teamId: unitId } : { playerId: unitId }),
          decidedBy: userId,
          decidedAt,
        })),
      )
      .run();
    return null;
  });
}

export const cancelWinners = (tournamentId: string) =>
  db.delete(award).where(eq(award.tournamentId, tournamentId)).run().changes > 0;

/** The names that visitors see on the leaderboard. */
export const listPublicWinners = (tournamentId: string) =>
  db
    .select({
      category: award.category,
      title: award.title,
      place: award.place,
      playerName: player.name,
      teamName: team.name,
    })
    .from(award)
    .leftJoin(player, eq(player.id, award.playerId))
    .leftJoin(team, eq(team.id, award.teamId))
    .where(eq(award.tournamentId, tournamentId))
    .orderBy(asc(award.id))
    .all()
    .map(({ playerName, teamName, ...values }) => ({ ...values, name: teamName ?? playerName ?? "" }));

export type PublicWinner = ReturnType<typeof listPublicWinners>[number];
