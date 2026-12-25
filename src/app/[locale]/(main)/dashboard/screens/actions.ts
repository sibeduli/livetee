"use server";

import { refresh } from "next/cache";

import { z } from "zod";

import { ROW_LIMIT_VALUES, SECONDS_VALUES } from "@/lib/tv/state";
import { requirePageAccess } from "@/server/session";
import { changeScreen, createScreen, deleteScreen, replaceCode, type ScreenChange } from "@/server/tv";

import { type ScreenValues, screenSchema, toTournamentId } from "./_components/schemas";

const isOneOf = (values: readonly string[]) => z.int().refine((value) => values.includes(String(value)));

const changeSchema = z
  .object({
    isPlaying: z.boolean(),
    secondsPerSlide: isOneOf(SECONDS_VALUES),
    rowLimit: isOneOf(ROW_LIMIT_VALUES),
    tournamentId: z.string().max(40).nullable(),
  })
  .partial();

/** Returns the id of the new screen. */
export async function createScreenAction(values: ScreenValues): Promise<string | null> {
  await requirePageAccess("screens");
  const parsed = screenSchema.safeParse(values);
  return parsed.success ? createScreen(parsed.data.name, toTournamentId(parsed.data.tournamentId)) : null;
}

export async function changeScreenAction(id: string, slide: number, change: ScreenChange): Promise<boolean> {
  await requirePageAccess("screens");
  const parsed = changeSchema.safeParse(change);
  const target = z.int().min(0).max(1000).safeParse(slide);
  if (!parsed.success || !target.success || !changeScreen(String(id), target.data, parsed.data)) return false;
  if (parsed.data.tournamentId !== undefined) refresh();
  return true;
}

export async function replaceCodeAction(id: string): Promise<boolean> {
  await requirePageAccess("screens");
  if (!replaceCode(String(id))) return false;
  refresh();
  return true;
}

export async function deleteScreenAction(id: string): Promise<boolean> {
  await requirePageAccess("screens");
  return deleteScreen(String(id));
}
