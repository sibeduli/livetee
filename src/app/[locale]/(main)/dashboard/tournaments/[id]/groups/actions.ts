"use server";

import { refresh } from "next/cache";

import { type GenerateValues, type GroupValues, generateSchema, groupSchema } from "@/lib/group/schema";
import { copyPreviousGroups, deleteGroup, type GroupError, generateGroups, moveUnit, saveGroup } from "@/server/groups";
import { requirePageAccess } from "@/server/session";

export type GroupResult = GroupError | "failed" | null;

/** The event and the round that the group belongs to. */
export interface RoundKey {
  tournamentId: string;
  roundId: string;
}

const toKey = ({ tournamentId, roundId }: RoundKey) => [String(tournamentId), String(roundId)] as const;
const toId = (id: string | null) => (id === null ? null : String(id));

function finish(error: GroupResult) {
  if (!error) refresh();
  return error;
}

export async function generateGroupsAction(key: RoundKey, values: GenerateValues): Promise<GroupResult> {
  await requirePageAccess("tournaments");
  const parsed = generateSchema.safeParse(values);
  return parsed.success ? finish(generateGroups(...toKey(key), parsed.data)) : "failed";
}

export async function copyGroupsAction(key: RoundKey): Promise<GroupResult> {
  await requirePageAccess("tournaments");
  return finish(copyPreviousGroups(...toKey(key)));
}

export async function saveGroupAction(key: RoundKey, id: string | null, values: GroupValues): Promise<GroupResult> {
  await requirePageAccess("tournaments");
  const parsed = groupSchema.safeParse(values);
  return parsed.success ? finish(saveGroup(...toKey(key), toId(id), parsed.data)) : "failed";
}

export async function deleteGroupAction(key: RoundKey, id: string): Promise<GroupResult> {
  await requirePageAccess("tournaments");
  return finish(deleteGroup(...toKey(key), String(id)));
}

export async function moveUnitAction(
  key: RoundKey,
  unitId: string,
  groupId: string | null,
  swapUnitId: string | null,
): Promise<GroupResult> {
  await requirePageAccess("tournaments");
  return finish(moveUnit(...toKey(key), String(unitId), toId(groupId), toId(swapUnitId)));
}
