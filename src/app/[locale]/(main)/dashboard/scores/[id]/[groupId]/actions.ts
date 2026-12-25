"use server";

import { refresh } from "next/cache";

import { type ScoreEntry, scoreEntriesSchema } from "@/lib/score/schema";
import { saveScores } from "@/server/score-entry";
import { requirePageAccess } from "@/server/session";

export async function saveScoresAction(tournamentId: string, groupId: string, entries: ScoreEntry[]): Promise<boolean> {
  const user = await requirePageAccess("scores");
  const parsed = scoreEntriesSchema.safeParse(entries);
  if (!parsed.success || !saveScores(String(tournamentId), String(groupId), parsed.data, user.id)) return false;

  refresh();
  return true;
}
