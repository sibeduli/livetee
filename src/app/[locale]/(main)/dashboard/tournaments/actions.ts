"use server";

import { revalidatePath } from "next/cache";

import { type TournamentValues, tournamentSchema } from "@/lib/tournament/schema";
import type { SaveError } from "@/server/scores";
import { requirePageAccess } from "@/server/session";
import { deleteTournament, saveTournament } from "@/server/tournaments";

export async function saveTournamentAction(id: string | null, values: TournamentValues): Promise<SaveError> {
  await requirePageAccess("tournaments");
  const parsed = tournamentSchema.safeParse(values);
  const error = parsed.success ? saveTournament(id === null ? null : String(id), parsed.data) : "failed";
  if (error) return error;

  revalidatePath("/[locale]/dashboard/tournaments", "layout");
  return null;
}

export async function deleteTournamentAction(id: string): Promise<boolean> {
  await requirePageAccess("tournaments");
  if (!deleteTournament(String(id))) return false;

  revalidatePath("/[locale]/dashboard/tournaments", "layout");
  return true;
}
