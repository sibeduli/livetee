"use server";

import { refresh } from "next/cache";

import { z } from "zod";

import { HOLE_COUNT } from "@/lib/course/schema";
import { MAX_STROKES } from "@/lib/score/schema";
import { requirePageAccess } from "@/server/session";
import { lockCard, unlockCard, type ValidationError } from "@/server/validation";

export type ValidationResult = ValidationError | "failed" | null;

const strokesSchema = z.array(z.int().min(1).max(MAX_STROKES)).length(HOLE_COUNT);

function finish(error: ValidationResult) {
  if (!error) refresh();
  return error;
}

export async function lockCardAction(
  tournamentId: string,
  roundId: string,
  unitId: string,
  strokes: number[],
): Promise<ValidationResult> {
  const user = await requirePageAccess("validation");
  const parsed = strokesSchema.safeParse(strokes);
  if (!parsed.success) return "incomplete";
  return finish(lockCard(String(tournamentId), String(roundId), String(unitId), parsed.data, user.id));
}

export async function unlockCardAction(
  tournamentId: string,
  roundId: string,
  unitId: string,
): Promise<ValidationResult> {
  await requirePageAccess("validation");
  return finish(unlockCard(String(tournamentId), String(roundId), String(unitId)));
}
