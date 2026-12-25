import { and, asc, eq, notInArray, sql } from "drizzle-orm";

import { checkImportRows, type ImportRow } from "@/lib/player/import";
import { formatHandicap, NONE, type PlayerValues, parseHandicap } from "@/lib/player/schema";

import { type Transaction, writeTransaction } from "./accounts";
import { db } from "./db";
import { division, player, score, team, tee, tournament } from "./db/schema";
import { hasScores, type SaveError } from "./scores";
import { randomUUID } from "node:crypto";

type Source = typeof db | Transaction;

const listDivisions = (source: Source, tournamentId: string) =>
  source.select().from(division).where(eq(division.tournamentId, tournamentId)).orderBy(asc(division.position)).all();

const listTeeNames = (source: Source) =>
  source
    .select({ name: tee.name })
    .from(tee)
    .orderBy(asc(tee.position))
    .all()
    .map((row) => row.name);

/** The division whose range holds the handicap, rounded to a whole number. */
export function findDivision(divisions: ReturnType<typeof listDivisions>, handicap: number | null) {
  if (handicap === null) return undefined;
  const rounded = Math.max(0, Math.round(handicap));
  return divisions.find(
    ({ minHandicap, maxHandicap }) =>
      minHandicap !== null && maxHandicap !== null && rounded >= minHandicap && rounded <= maxHandicap,
  );
}

export function getPlayers(tournamentId: string) {
  const event = db.select().from(tournament).where(eq(tournament.id, tournamentId)).get();
  if (!event) return null;

  const isScramble = event.playType === "scramble";
  const divisions = listDivisions(db, tournamentId);
  const rows = db
    .select({ player, team })
    .from(player)
    .leftJoin(team, eq(team.id, player.teamId))
    .where(eq(player.tournamentId, tournamentId))
    .orderBy(sql`lower(${player.name})`)
    .all();

  return {
    event: { id: event.id, name: event.name, isScramble, isDivisionLater: event.divisionMethod === "system36" },
    divisions: divisions.map(({ id, name }) => ({ id, name })),
    teeNames: listTeeNames(db),
    players: rows.map((row) => {
      const chosenId = isScramble ? row.team?.divisionId : row.player.divisionId;
      const chosen = divisions.find((item) => item.id === chosenId);
      const automatic =
        isScramble || event.divisionMethod === "system36" ? undefined : findDivision(divisions, row.player.handicap);
      return {
        id: row.player.id,
        teamId: row.player.teamId,
        handicap: row.player.handicap,
        divisionId: (chosen ?? automatic)?.id ?? null,
        divisionName: (chosen ?? automatic)?.name ?? null,
        values: {
          name: row.player.name,
          handicap: formatHandicap(row.player.handicap),
          gender: row.player.gender ?? NONE,
          teeName: row.player.teeName ?? NONE,
          divisionId: chosen?.id ?? NONE,
          teamName: row.team?.name ?? "",
        } satisfies PlayerValues,
      };
    }),
  };
}

export type PlayersData = NonNullable<ReturnType<typeof getPlayers>>;
export type PlayerRow = PlayersData["players"][number];

/** Finds the team by name or creates it. */
function getTeamId(tx: Transaction, tournamentId: string, name: string) {
  if (name === "") return null;
  const teams = tx.select().from(team).where(eq(team.tournamentId, tournamentId)).all();
  const existing = teams.find((item) => item.name.toLowerCase() === name.toLowerCase());
  if (existing) return existing.id;

  const id = randomUUID();
  tx.insert(team).values({ id, tournamentId, name }).run();
  return id;
}

const isMemberOf = (tx: Transaction, playerId: string | null, teamId: string) =>
  playerId !== null && tx.select().from(player).where(eq(player.id, playerId)).get()?.teamId === teamId;

/** The whole team is in one division. A player who joins can only fill it in when it is still empty. */
function setTeamDivision(tx: Transaction, teamId: string, divisionId: string | null, isMember: boolean) {
  const current = tx.select().from(team).where(eq(team.id, teamId)).get();
  if (isMember || !current?.divisionId) tx.update(team).set({ divisionId }).where(eq(team.id, teamId)).run();
}

function writePlayer(tx: Transaction, tournamentId: string, id: string | null, values: PlayerValues) {
  const isScramble =
    tx.select({ playType: tournament.playType }).from(tournament).where(eq(tournament.id, tournamentId)).get()
      ?.playType === "scramble";
  const divisionId = listDivisions(tx, tournamentId).find((item) => item.id === values.divisionId)?.id ?? null;
  const teamId = isScramble ? getTeamId(tx, tournamentId, values.teamName) : null;
  if (teamId) setTeamDivision(tx, teamId, divisionId, isMemberOf(tx, id, teamId));

  const row = {
    name: values.name,
    handicap: parseHandicap(values.handicap) ?? null,
    gender: values.gender === "none" ? null : values.gender,
    teeName: listTeeNames(tx).find((name) => name === values.teeName) ?? null,
    divisionId: isScramble ? null : divisionId,
    teamId,
  };
  if (id === null) {
    tx.insert(player)
      .values({ id: randomUUID(), tournamentId, ...row })
      .run();
    return true;
  }
  return (
    tx
      .update(player)
      .set(row)
      .where(and(eq(player.id, id), eq(player.tournamentId, tournamentId)))
      .run().changes > 0
  );
}

function removeEmptyTeams(tx: Transaction, tournamentId: string) {
  const used = tx
    .select({ id: player.teamId })
    .from(player)
    .where(eq(player.tournamentId, tournamentId))
    .all()
    .flatMap((row) => row.id ?? []);
  tx.delete(team)
    .where(and(eq(team.tournamentId, tournamentId), notInArray(team.id, used)))
    .run();
}

const eventExists = (tx: Transaction, id: string) =>
  tx.select({ id: tournament.id }).from(tournament).where(eq(tournament.id, id)).get() !== undefined;

/** Scores of a team stay with that team, so its players cannot leave once scores are entered. */
function changesScoredTeam(tx: Transaction, tournamentId: string, id: string, teamName: string) {
  const event = tx.select().from(tournament).where(eq(tournament.id, tournamentId)).get();
  if (event?.playType !== "scramble") return false;

  const current = tx
    .select({ teamId: player.teamId, teamName: team.name })
    .from(player)
    .leftJoin(team, eq(team.id, player.teamId))
    .where(eq(player.id, id))
    .get();
  if ((current?.teamName ?? "").toLowerCase() === teamName.toLowerCase()) return false;
  return (
    hasScores(tx, eq(score.playerId, id)) || (current?.teamId ? hasScores(tx, eq(score.teamId, current.teamId)) : false)
  );
}

export function savePlayer(tournamentId: string, id: string | null, values: PlayerValues) {
  return writeTransaction((tx): SaveError => {
    if (!eventExists(tx, tournamentId)) return "failed";
    if (id !== null && changesScoredTeam(tx, tournamentId, id, values.teamName)) return "hasScores";
    const isSaved = writePlayer(tx, tournamentId, id, values);
    removeEmptyTeams(tx, tournamentId);
    return isSaved ? null : "failed";
  });
}

export function deletePlayer(tournamentId: string, id: string) {
  return writeTransaction((tx): SaveError => {
    const current = tx.select().from(player).where(eq(player.id, id)).get();
    const isLastInTeam =
      current?.teamId && tx.select().from(player).where(eq(player.teamId, current.teamId)).all().length === 1;
    if (hasScores(tx, eq(score.playerId, id))) return "hasScores";
    if (current?.teamId && isLastInTeam && hasScores(tx, eq(score.teamId, current.teamId))) return "hasScores";

    const { changes } = tx
      .delete(player)
      .where(and(eq(player.id, id), eq(player.tournamentId, tournamentId)))
      .run();
    removeEmptyTeams(tx, tournamentId);
    return changes > 0 ? null : "failed";
  });
}

/** Checks every row again on the server and adds the good ones. Returns how many were added. */
export function importPlayers(tournamentId: string, rows: ImportRow[]) {
  return writeTransaction((tx) => {
    if (!eventExists(tx, tournamentId)) return null;
    const checked = checkImportRows(rows, {
      divisions: listDivisions(tx, tournamentId),
      teeNames: listTeeNames(tx),
      existingNames: tx
        .select({ name: player.name })
        .from(player)
        .where(eq(player.tournamentId, tournamentId))
        .all()
        .map((row) => row.name),
    });
    const players = checked.flatMap((item) => ("player" in item ? item.player : []));
    for (const values of players) writePlayer(tx, tournamentId, null, values);
    return players.length;
  });
}
