import { HOLE_COUNT } from "@/lib/course/schema";

import { type GenerateValues, type GroupMethod, LETTERS, MAX_GROUP_SIZE } from "./schema";

/** What moves together: one player, or a whole team in a scramble. */
export interface Unit {
  id: string;
  playerIds: string[];
  handicap: number | null;
  divisionId: string | null;
}

const countPlayers = (units: Unit[]) => units.reduce((total, unit) => total + unit.playerIds.length, 0);

/** Goes through the units from low to high handicap and back again, so every group gets a similar mix. */
function split(units: Unit[], size: number) {
  const sorted = [...units].sort((a, b) => (a.handicap ?? Infinity) - (b.handicap ?? Infinity) || 0);
  const groups: Unit[][] = Array.from({ length: Math.ceil(countPlayers(units) / size) }, () => []);

  for (const unit of sorted) {
    const fitting = groups.filter((group) => countPlayers(group) + unit.playerIds.length <= size);
    const fewest = Math.min(...fitting.map(countPlayers));
    const emptiest = fitting.filter((group) => countPlayers(group) === fewest);
    const target = emptiest.at((emptiest[0]?.length ?? 0) % 2 === 0 ? 0 : -1);
    if (target) target.push(unit);
    else groups.push([unit]);
  }
  return groups.filter((group) => group.length > 0);
}

/** Nobody should walk alone, so a lone player may make another group one larger than chosen. */
function joinLonePlayers(groups: Unit[][]) {
  const result = groups.filter((group) => countPlayers(group) > 1);
  for (const lone of groups.filter((group) => countPlayers(group) === 1)) {
    const target = result
      .filter((group) => countPlayers(group) < MAX_GROUP_SIZE)
      .sort((a, b) => countPlayers(a) - countPlayers(b))[0];
    if (target) target.push(...lone);
    else result.push(lone);
  }
  return result;
}

export function makeGroups(units: Unit[], method: GroupMethod, size: number, divisionIds: string[]) {
  if (method === "mixed") return joinLonePlayers(split(units, size));

  const byDivision = [...divisionIds, null].map((id) =>
    units.filter(
      (unit) => (unit.divisionId !== null && divisionIds.includes(unit.divisionId) ? unit.divisionId : null) === id,
    ),
  );
  return joinLonePlayers(byDivision.flatMap((members) => split(members, size)));
}

export function addMinutes(time: string, minutes: number) {
  const [hours, rest] = time.split(":").map(Number);
  const total = (((hours * 60 + rest + minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/** Shotgun fills 1A to 18A first, then 1B to 18B. Tee times follow each other from hole 1, or from 1 and 10. */
export function getStart(index: number, isShotgun: boolean, startTime: string, options: GenerateValues) {
  if (isShotgun) {
    return {
      startHole: (index % HOLE_COUNT) + 1,
      letter: LETTERS[Math.floor(index / HOLE_COUNT)] ?? null,
      teeTime: null,
    };
  }
  const holes = options.startHoles === "two" ? [1, HOLE_COUNT / 2 + 1] : [1];
  return {
    startHole: holes[index % holes.length],
    letter: null,
    teeTime: addMinutes(startTime, Math.floor(index / holes.length) * Number(options.interval)),
  };
}
