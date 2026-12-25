import { and, eq } from "drizzle-orm";

import { HOLE_COUNT } from "@/lib/course/schema";

import { writeTransaction } from "./accounts";
import { db } from "./db";
import { award, lockedCard, score, tournament, user } from "./db/schema";
import { getGroups } from "./groups";
import { getPars, listScores } from "./score-entry";
import { listTournaments } from "./tournaments";

export type ValidationError = "notFound" | "incomplete" | "hasWinners";

const canValidate = (status: string | undefined) => status === "running" || status === "finished";

export const listTournamentsToValidate = () => listTournaments().filter((event) => canValidate(event.status));

const getEvent = (id: string) => {
  const event = db.select().from(tournament).where(eq(tournament.id, id)).get();
  return canValidate(event?.status) ? event : undefined;
};

export const hasWinners = (tournamentId: string) =>
  db.select({ id: award.id }).from(award).where(eq(award.tournamentId, tournamentId)).limit(1).get() !== undefined;

export function getValidationRound(tournamentId: string, roundId?: string) {
  const event = getEvent(tournamentId);
  const data = event && getGroups(tournamentId, roundId);
  if (!data) return null;

  const strokes = new Map<string, (number | null)[]>();
  for (const { unitId, hole, strokes: value } of listScores(data.roundId)) {
    const card = strokes.get(unitId) ?? Array<number | null>(HOLE_COUNT).fill(null);
    card[hole - 1] = value;
    strokes.set(unitId, card);
  }
  const locks = new Map(
    db
      .select({ playerId: lockedCard.playerId, teamId: lockedCard.teamId, by: user.name, at: lockedCard.lockedAt })
      .from(lockedCard)
      .leftJoin(user, eq(user.id, lockedCard.lockedBy))
      .where(eq(lockedCard.roundId, data.roundId))
      .all()
      .map(({ playerId, teamId, by, at }) => [teamId ?? playerId, { by, at }]),
  );
  const toCard = (group: (typeof data.groups)[number] | null) => (unit: (typeof data.waiting)[number]) => {
    const card = strokes.get(unit.id) ?? Array<number | null>(HOLE_COUNT).fill(null);
    return {
      unit,
      start: group && { startHole: group.startHole, letter: group.letter, teeTime: group.teeTime },
      strokes: card,
      holesDone: card.filter((value) => value !== null).length,
      lock: locks.get(unit.id) ?? null,
    };
  };

  return {
    event: data.event,
    rounds: data.rounds,
    roundId: data.roundId,
    hasWinners: hasWinners(tournamentId),
    cards: [...data.groups.flatMap((group) => group.units.map(toCard(group))), ...data.waiting.map(toCard(null))],
  };
}

export type ValidationRound = NonNullable<ReturnType<typeof getValidationRound>>;
export type ValidationCard = ValidationRound["cards"][number];

export function getValidationCard(tournamentId: string, roundId: string, unitId: string) {
  const data = getValidationRound(tournamentId, roundId);
  const card = data?.cards.find((item) => item.unit.id === unitId);
  if (!data || !card || data.roundId !== roundId) return null;
  const { cards: _cards, ...round } = data;
  return { ...round, card, pars: getPars(tournamentId) };
}

export type ValidationCardData = NonNullable<ReturnType<typeof getValidationCard>>;

/** Saves the corrections and locks the card in one go. */
export function lockCard(tournamentId: string, roundId: string, unitId: string, strokes: number[], userId: string) {
  return writeTransaction((tx): ValidationError | null => {
    const data = getValidationCard(tournamentId, roundId, unitId);
    if (!data || data.card.lock) return "notFound";
    if (data.hasWinners) return "hasWinners";
    if (strokes.length !== HOLE_COUNT) return "incomplete";

    const owner = data.card.unit.isTeam ? { teamId: unitId } : { playerId: unitId };
    const column = data.card.unit.isTeam ? score.teamId : score.playerId;
    strokes.forEach((value, index) => {
      if (value === data.card.strokes[index]) return;
      const values = { strokes: value, enteredBy: userId, enteredAt: new Date() };
      tx.insert(score)
        .values({ roundId, hole: index + 1, ...owner, ...values })
        .onConflictDoUpdate({ target: [score.roundId, column, score.hole], set: values })
        .run();
    });
    tx.insert(lockedCard)
      .values({ roundId, ...owner, lockedBy: userId, lockedAt: new Date() })
      .run();
    return null;
  });
}

export function unlockCard(tournamentId: string, roundId: string, unitId: string) {
  return writeTransaction((tx): ValidationError | null => {
    const data = getValidationCard(tournamentId, roundId, unitId);
    if (!data?.card.lock) return "notFound";
    if (data.hasWinners) return "hasWinners";
    const column = data.card.unit.isTeam ? lockedCard.teamId : lockedCard.playerId;
    tx.delete(lockedCard)
      .where(and(eq(lockedCard.roundId, roundId), eq(column, unitId)))
      .run();
    return null;
  });
}
