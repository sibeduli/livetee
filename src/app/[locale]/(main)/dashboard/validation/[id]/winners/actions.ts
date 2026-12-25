"use server";

import { revalidatePath } from "next/cache";

import { z } from "zod";

import { AWARD_CATEGORIES } from "@/lib/tournament/options";
import { requirePageAccess } from "@/server/session";
import { type AwardInput, cancelWinners, confirmWinners, type WinnersError } from "@/server/winners";

export type WinnersResult = WinnersError | "failed" | null;

const awardsSchema = z
  .array(
    z.object({
      category: z.enum(AWARD_CATEGORIES),
      title: z.string().trim().min(1).max(60).nullable(),
      place: z.int().min(1).max(10),
      unitId: z.string().max(40),
    }),
  )
  .max(100)
  .refine((awards) => awards.every((award) => award.category !== "special" || award.title));

const update = () => revalidatePath("/[locale]", "layout");

export async function confirmWinnersAction(tournamentId: string, awards: AwardInput[]): Promise<WinnersResult> {
  const user = await requirePageAccess("validation");
  const parsed = awardsSchema.safeParse(awards);
  if (!parsed.success) return "incomplete";
  const error = confirmWinners(String(tournamentId), parsed.data, user.id);
  if (!error) update();
  return error;
}

export async function cancelWinnersAction(tournamentId: string): Promise<WinnersResult> {
  await requirePageAccess("validation");
  if (!cancelWinners(String(tournamentId))) return "notFound";
  update();
  return null;
}
