import { z } from "zod";

import { HOLE_COUNT, PAR_VALUES } from "@/lib/course/schema";

export const MAX_STROKES = 20;
const MAX_ENTRIES = HOLE_COUNT * 8;

export const scoreEntriesSchema = z
  .array(
    z.object({
      /** A player, or a team in a scramble. */
      unitId: z.string().max(40),
      hole: z.int().min(1).max(HOLE_COUNT),
      /** Null takes the score away. */
      strokes: z.int().min(1).max(MAX_STROKES).nullable(),
    }),
  )
  .min(1)
  .max(MAX_ENTRIES);

export type ScoreEntry = z.infer<typeof scoreEntriesSchema>[number];

const RESULTS = {
  "-3": "albatross",
  "-2": "eagle",
  "-1": "birdie",
  "0": "par",
  "1": "bogey",
  "2": "doubleBogey",
} as const;
export type ScoreResult = (typeof RESULTS)[keyof typeof RESULTS] | "holeInOne";

/** The golf name of a score, or null when it is further above par. */
export function getResult(strokes: number, par: number): ScoreResult | null {
  if (strokes === 1) return "holeInOne";
  const difference = String(strokes - par);
  return difference in RESULTS ? RESULTS[difference as keyof typeof RESULTS] : null;
}

/** Golf writes par as E, and always shows a plus above par. */
export function formatToPar(difference: number) {
  if (difference === 0) return "E";
  return difference > 0 ? `+${difference}` : String(difference);
}

export const DEFAULT_PAR = Number(PAR_VALUES[1]);
