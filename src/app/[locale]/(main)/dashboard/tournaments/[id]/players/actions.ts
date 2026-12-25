"use server";

import { revalidatePath } from "next/cache";

import { z } from "zod";

import { type ImportRow, MAX_IMPORT_ROWS } from "@/lib/player/import";
import { type PlayerValues, playerSchema } from "@/lib/player/schema";
import { deletePlayer, importPlayers, savePlayer } from "@/server/players";
import type { SaveError } from "@/server/scores";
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

const update = () => revalidatePath("/[locale]/dashboard/tournaments", "layout");

function finish(error: SaveError) {
  if (!error) update();
  return error;
}

export async function savePlayerAction(tournamentId: string, id: string | null, values: PlayerValues) {
  await requirePageAccess("tournaments");
  const parsed = playerSchema.safeParse(values);
  if (!parsed.success) return "failed";
  return finish(savePlayer(String(tournamentId), id === null ? null : String(id), parsed.data));
}

export async function deletePlayerAction(tournamentId: string, id: string) {
  await requirePageAccess("tournaments");
  return finish(deletePlayer(String(tournamentId), String(id)));
}

export async function importPlayersAction(tournamentId: string, rows: ImportRow[]) {
  await requirePageAccess("tournaments");
  const parsed = rowsSchema.safeParse(rows);
  if (!parsed.success) return null;
  const added = importPlayers(String(tournamentId), parsed.data);
  if (added) update();
  return added;
}
