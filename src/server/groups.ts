import { and, asc, eq, inArray, ne } from "drizzle-orm";

import { HOLE_COUNT } from "@/lib/course/schema";
import { addMinutes, getStart, makeGroups, type Unit } from "@/lib/group/generate";
import { type GenerateValues, type GroupValues, LETTERS, MAX_GROUP_SIZE } from "@/lib/group/schema";

import { type Transaction, writeTransaction } from "./accounts";
import { db } from "./db";
import { playingGroup, playingGroupMember, round, score, tournament } from "./db/schema";
import { getPlayers } from "./players";
import { hasScores } from "./scores";
import { randomUUID } from "node:crypto";

export type GroupError = "hasScores" | "taken" | "full" | "notFound" | "tooMany";
type Result = GroupError | null;

const listRounds = (tournamentId: string) =>
  db
    .select({ id: round.id, date: round.date, startTime: round.startTime })
    .from(round)
    .where(eq(round.tournamentId, tournamentId))
    .orderBy(asc(round.date), asc(round.startTime))
    .all();

/** One unit per player, or per team in a scramble. */
export function getUnits({ event, players }: NonNullable<ReturnType<typeof getPlayers>>) {
  const units = new Map<string, Unit & { name: string; members: string[] }>();
  for (const { id, teamId, handicap, divisionId, values } of players) {
    const unitId = (event.isScramble && teamId) || id;
    const unit = units.get(unitId);
    if (unit) {
      unit.playerIds.push(id);
      unit.members.push(values.name);
      continue;
    }
    const isTeam = unitId !== id;
    units.set(unitId, {
      id: unitId,
      playerIds: [id],
      members: [values.name],
      name: isTeam ? values.teamName : values.name,
      handicap,
      divisionId,
    });
  }
  return [...units.values()].map((unit) => ({ ...unit, isTeam: event.isScramble && unit.id !== unit.playerIds[0] }));
}

export function getGroups(tournamentId: string, roundId?: string) {
  const data = getPlayers(tournamentId);
  const event = db.select().from(tournament).where(eq(tournament.id, tournamentId)).get();
  const rounds = listRounds(tournamentId);
  const current = rounds.find((item) => item.id === roundId) ?? rounds[0];
  if (!data || !event || !current) return null;

  const members = new Map(
    db
      .select()
      .from(playingGroupMember)
      .where(eq(playingGroupMember.roundId, current.id))
      .all()
      .map((row) => [row.playerId, row.groupId]),
  );
  const divisionNames = new Map(data.divisions.map(({ id, name }) => [id, name]));
  const units = getUnits(data).map(({ handicap: _handicap, divisionId, ...unit }) => ({
    ...unit,
    divisionName: (divisionId && divisionNames.get(divisionId)) || null,
    groupId: members.get(unit.playerIds[0]) ?? null,
  }));

  return {
    event: {
      id: event.id,
      name: event.name,
      isScramble: event.playType === "scramble",
      isShotgun: event.startType === "shotgun",
      hasDivisions: data.divisions.length > 0,
    },
    rounds,
    roundId: current.id,
    groups: db
      .select()
      .from(playingGroup)
      .where(eq(playingGroup.roundId, current.id))
      .orderBy(asc(playingGroup.teeTime), asc(playingGroup.startHole), asc(playingGroup.letter))
      .all()
      .map(({ roundId: _roundId, ...group }) => ({
        ...group,
        units: units.filter((unit) => unit.groupId === group.id),
      })),
    waiting: units.filter((unit) => unit.groupId === null),
  };
}

export type GroupsData = NonNullable<ReturnType<typeof getGroups>>;
export type GroupRow = GroupsData["groups"][number];
export type UnitRow = GroupsData["waiting"][number];

const findRound = (tx: Transaction, tournamentId: string, roundId: string) =>
  tx
    .select()
    .from(round)
    .where(and(eq(round.id, roundId), eq(round.tournamentId, tournamentId)))
    .get();

const findGroup = (tx: Transaction, roundId: string, groupId: string) =>
  tx
    .select()
    .from(playingGroup)
    .where(and(eq(playingGroup.id, groupId), eq(playingGroup.roundId, roundId)))
    .get();

/** Replaces all groups of the round. */
export function generateGroups(tournamentId: string, roundId: string, options: GenerateValues): Result {
  const data = getPlayers(tournamentId);
  if (!data) return "notFound";
  const isShotgun = db.select().from(tournament).where(eq(tournament.id, tournamentId)).get()?.startType === "shotgun";
  const groups = makeGroups(
    getUnits(data),
    options.method,
    Number(options.size),
    data.divisions.map((item) => item.id),
  );
  if (isShotgun && groups.length > HOLE_COUNT * LETTERS.length) return "tooMany";

  return writeTransaction((tx) => {
    const current = findRound(tx, tournamentId, roundId);
    if (!current) return "notFound";

    if (hasScores(tx, eq(score.roundId, roundId))) return "hasScores";
    tx.delete(playingGroup).where(eq(playingGroup.roundId, roundId)).run();
    groups.forEach((units, index) => {
      const groupId = randomUUID();
      tx.insert(playingGroup)
        .values({ id: groupId, roundId, ...getStart(index, isShotgun, current.startTime, options) })
        .run();
      tx.insert(playingGroupMember)
        .values(units.flatMap((unit) => unit.playerIds).map((playerId) => ({ roundId, groupId, playerId })))
        .run();
    });
    return null;
  });
}

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

/** Copies the groups of the round before this one. Tee times move along with the start time of the day. */
export function copyPreviousGroups(tournamentId: string, roundId: string): Result {
  const rounds = listRounds(tournamentId);
  const index = rounds.findIndex((item) => item.id === roundId);
  const current = rounds[index];
  const previous = rounds[index - 1];
  if (!current || !previous) return "notFound";
  const shift = toMinutes(current.startTime) - toMinutes(previous.startTime);

  return writeTransaction((tx) => {
    const groups = tx.select().from(playingGroup).where(eq(playingGroup.roundId, previous.id)).all();
    if (groups.length === 0) return "notFound";

    if (hasScores(tx, eq(score.roundId, roundId))) return "hasScores";
    tx.delete(playingGroup).where(eq(playingGroup.roundId, roundId)).run();
    for (const group of groups) {
      const id = randomUUID();
      const members = tx.select().from(playingGroupMember).where(eq(playingGroupMember.groupId, group.id)).all();
      tx.insert(playingGroup)
        .values({ ...group, id, roundId, teeTime: group.teeTime && addMinutes(group.teeTime, shift) })
        .run();
      for (const { playerId } of members)
        tx.insert(playingGroupMember).values({ roundId, groupId: id, playerId }).run();
    }
    return null;
  });
}

/** Creates the group when there is no id. */
export function saveGroup(tournamentId: string, roundId: string, groupId: string | null, values: GroupValues): Result {
  return writeTransaction((tx) => {
    if (!findRound(tx, tournamentId, roundId)) return "notFound";
    const event = tx.select().from(tournament).where(eq(tournament.id, tournamentId)).get();
    const isShotgun = event?.startType === "shotgun";
    const start = {
      startHole: Number(values.startHole),
      letter: isShotgun ? values.letter : null,
      teeTime: isShotgun ? null : values.teeTime,
    };

    const others = tx
      .select()
      .from(playingGroup)
      .where(and(eq(playingGroup.roundId, roundId), groupId === null ? undefined : ne(playingGroup.id, groupId)))
      .all();
    const isTaken = others.some(
      (other) =>
        other.startHole === start.startHole && other.letter === start.letter && other.teeTime === start.teeTime,
    );
    if (isTaken) return "taken";

    if (groupId === null) {
      tx.insert(playingGroup)
        .values({ id: randomUUID(), roundId, ...start })
        .run();
      return null;
    }
    if (!findGroup(tx, roundId, groupId)) return "notFound";
    tx.update(playingGroup).set(start).where(eq(playingGroup.id, groupId)).run();
    return null;
  });
}

/** The players stay in the event and can be put in another group. */
export function deleteGroup(tournamentId: string, roundId: string, groupId: string): Result {
  return writeTransaction((tx) => {
    if (!findRound(tx, tournamentId, roundId) || !findGroup(tx, roundId, groupId)) return "notFound";
    tx.delete(playingGroup).where(eq(playingGroup.id, groupId)).run();
    return null;
  });
}

function placePlayers(tx: Transaction, roundId: string, playerIds: string[], groupId: string | null) {
  tx.delete(playingGroupMember)
    .where(and(eq(playingGroupMember.roundId, roundId), inArray(playingGroupMember.playerId, playerIds)))
    .run();
  if (groupId === null) return;
  tx.insert(playingGroupMember)
    .values(playerIds.map((playerId) => ({ roundId, playerId, groupId })))
    .run();
}

/** Without a group the player or team waits outside. With a swap, the other one takes the old place. */
export function moveUnit(
  tournamentId: string,
  roundId: string,
  unitId: string,
  groupId: string | null,
  swapUnitId: string | null,
): Result {
  const data = getGroups(tournamentId, roundId);
  if (!data || data.roundId !== roundId) return "notFound";
  const units = [...data.groups.flatMap((group) => group.units), ...data.waiting];
  const unit = units.find((item) => item.id === unitId);
  const swap = swapUnitId === null ? null : units.find((item) => item.id === swapUnitId && item.groupId === groupId);
  if (!unit || swap === undefined) return "notFound";

  return writeTransaction((tx) => {
    if (groupId !== null && !findGroup(tx, roundId, groupId)) return "notFound";
    const countWithout = (id: string, playerIds: string[]) =>
      tx
        .select()
        .from(playingGroupMember)
        .where(eq(playingGroupMember.groupId, id))
        .all()
        .filter((row) => !playerIds.includes(row.playerId)).length;
    // A team that is larger than a normal group may still walk together when it is alone.
    const fits = (id: string | null, joining: string[], leaving: string[]) => {
      if (id === null) return true;
      const others = countWithout(id, [...joining, ...leaving]);
      return others === 0 || others + joining.length <= MAX_GROUP_SIZE;
    };
    const swapped = swap?.playerIds ?? [];
    if (!fits(groupId, unit.playerIds, swapped)) return "full";
    if (swap && !fits(unit.groupId, swapped, unit.playerIds)) return "full";

    if (swap) placePlayers(tx, roundId, swapped, unit.groupId);
    placePlayers(tx, roundId, unit.playerIds, groupId);
    return null;
  });
}
