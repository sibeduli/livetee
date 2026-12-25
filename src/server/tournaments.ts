import { and, asc, count, eq, notInArray } from "drizzle-orm";

import { HOLE_COUNT } from "@/lib/course/schema";
import type { TournamentValues } from "@/lib/tournament/schema";

import { type Transaction, writeTransaction } from "./accounts";
import { db } from "./db";
import { division, hole, player, round, score, tournament, tournamentHole } from "./db/schema";
import type { SaveError } from "./scores";
import { randomUUID } from "node:crypto";

const DEFAULT_PAR = 4;

const toText = (value: number | null) => (value === null ? "" : String(value));
const toNumber = (value: string) => (value === "" ? null : Number(value));

/** The event with the latest first day comes first. */
export function listTournaments() {
  const rounds = db.select().from(round).orderBy(asc(round.date), asc(round.startTime)).all();
  const divisions = db.select({ tournamentId: division.tournamentId }).from(division).all();
  const playerCounts = new Map(
    db
      .select({ tournamentId: player.tournamentId, players: count() })
      .from(player)
      .groupBy(player.tournamentId)
      .all()
      .map((row) => [row.tournamentId, row.players]),
  );

  return db
    .select()
    .from(tournament)
    .all()
    .map((row) => ({
      ...row,
      dates: [...new Set(rounds.filter((item) => item.tournamentId === row.id).map((item) => item.date))],
      playerCount: playerCounts.get(row.id) ?? 0,
      divisionCount: divisions.filter((item) => item.tournamentId === row.id).length,
    }))
    .sort((first, second) => (second.dates[0] ?? "").localeCompare(first.dates[0] ?? ""));
}

export type TournamentRow = ReturnType<typeof listTournaments>[number];

export function getTournament(id: string): TournamentValues | null {
  const saved = db.select().from(tournament).where(eq(tournament.id, id)).get();
  if (!saved) return null;

  const { id: _id, ...values } = saved;
  return {
    ...values,
    rounds: db
      .select({ id: round.id, date: round.date, startTime: round.startTime })
      .from(round)
      .where(eq(round.tournamentId, id))
      .orderBy(asc(round.date), asc(round.startTime))
      .all(),
    divisions: db
      .select()
      .from(division)
      .where(eq(division.tournamentId, id))
      .orderBy(asc(division.position))
      .all()
      .map((row) => ({
        id: row.id,
        name: row.name,
        minHandicap: toText(row.minHandicap),
        maxHandicap: toText(row.maxHandicap),
      })),
  };
}

function copyCourse(tx: Transaction, tournamentId: string) {
  const pars = new Map(
    tx
      .select()
      .from(hole)
      .all()
      .map((row) => [row.number, row.par]),
  );
  tx.insert(tournamentHole)
    .values(
      Array.from({ length: HOLE_COUNT }, (_, index) => ({
        tournamentId,
        number: index + 1,
        par: pars.get(index + 1) ?? DEFAULT_PAR,
      })),
    )
    .onConflictDoNothing()
    .run();
}

/** Entered scores must stay reachable, so their round, the way of playing and the running status are kept. */
function wouldLoseScores(
  tx: Transaction,
  id: string,
  rounds: TournamentValues["rounds"],
  { playType, status }: Pick<TournamentValues, "playType" | "status">,
) {
  const scoredRounds = tx
    .selectDistinct({ id: score.roundId })
    .from(score)
    .innerJoin(round, eq(round.id, score.roundId))
    .where(eq(round.tournamentId, id))
    .all();
  if (scoredRounds.length === 0) return false;

  const saved = tx.select().from(tournament).where(eq(tournament.id, id)).get();
  const isRoundRemoved = scoredRounds.some((scored) => !rounds.some((item) => item.id === scored.id));
  return isRoundRemoved || saved?.playType !== playType || status === "draft" || status === "open";
}

/** Creates the event when there is no id. Rounds and divisions keep their id, because players will point to them. */
export function saveTournament(id: string | null, { rounds, divisions, ...values }: TournamentValues) {
  return writeTransaction((tx): SaveError => {
    const tournamentId = id ?? randomUUID();
    if (id !== null && wouldLoseScores(tx, id, rounds, values)) return "hasScores";
    if (id === null) {
      tx.insert(tournament)
        .values({ id: tournamentId, ...values })
        .run();
    } else if (!tx.update(tournament).set(values).where(eq(tournament.id, id)).run().changes) {
      return "failed";
    }

    const savedRounds = tx.select({ id: round.id }).from(round).where(eq(round.tournamentId, tournamentId)).all();
    const keptRounds = rounds.map((item) => ({
      ...item,
      tournamentId,
      id: savedRounds.some((saved) => saved.id === item.id) ? item.id : randomUUID(),
    }));
    tx.delete(round)
      .where(
        and(
          eq(round.tournamentId, tournamentId),
          notInArray(
            round.id,
            keptRounds.map((item) => item.id),
          ),
        ),
      )
      .run();
    for (const item of keptRounds) {
      tx.insert(round).values(item).onConflictDoUpdate({ target: round.id, set: item }).run();
    }

    const savedDivisions = tx
      .select({ id: division.id })
      .from(division)
      .where(eq(division.tournamentId, tournamentId))
      .all();
    const keptDivisions = divisions.map((item, position) => ({
      tournamentId,
      position,
      name: item.name,
      id: savedDivisions.some((saved) => saved.id === item.id) ? item.id : randomUUID(),
      minHandicap: toNumber(item.minHandicap),
      maxHandicap: toNumber(item.maxHandicap),
    }));
    tx.delete(division)
      .where(
        and(
          eq(division.tournamentId, tournamentId),
          notInArray(
            division.id,
            keptDivisions.map((item) => item.id),
          ),
        ),
      )
      .run();
    for (const item of keptDivisions) {
      tx.insert(division).values(item).onConflictDoUpdate({ target: division.id, set: item }).run();
    }

    if (values.status === "running" || values.status === "finished") copyCourse(tx, tournamentId);
    return null;
  });
}

/** Only drafts can be deleted, so results are never lost by accident. */
export function deleteTournament(id: string) {
  return (
    db
      .delete(tournament)
      .where(and(eq(tournament.id, id), eq(tournament.status, "draft")))
      .run().changes > 0
  );
}
