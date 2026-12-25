"use server";

import { revalidatePath } from "next/cache";

import { z } from "zod";

import { type ImportRow, MAX_IMPORT_ROWS } from "@/lib/player/import";
import { type PlayerValues, playerSchema } from "@/lib/player/schema";
import { deletePlayer, importPlayers, savePlayer } from "@/server/players";
import { requirePageAccess } from "@/server/session";

const cellSchema = z.string().max(200);
const rowsSchema = z
  .array(
    z.object({
      name: cellSchema,
      handicap: cellSchema,
      gender: cellSchema,
      division: cellSchema,
      tee: cellSchema,
      team: cellSchema,
    }),
  )
  .max(MAX_IMPORT_ROWS);

function finish<Result>(result: Result) {
  if (result) revalidatePath("/[locale]/dashboard/tournaments", "layout");
  return result;
}

export async function savePlayerAction(tournamentId: string, id: string | null, values: PlayerValues) {
  await requirePageAccess("tournaments");
  const parsed = playerSchema.safeParse(values);
  return parsed.success && finish(savePlayer(String(tournamentId), id === null ? null : String(id), parsed.data));
}

export async function deletePlayerAction(tournamentId: string, id: string) {
  await requirePageAccess("tournaments");
  return finish(deletePlayer(String(tournamentId), String(id)));
}

export async function importPlayersAction(tournamentId: string, rows: ImportRow[]) {
  await requirePageAccess("tournaments");
  const parsed = rowsSchema.safeParse(rows);
  return parsed.success ? finish(importPlayers(String(tournamentId), parsed.data)) : null;
}
