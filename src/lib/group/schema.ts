import { z } from "zod";

import { HOLE_COUNT } from "@/lib/course/schema";

export const MAX_GROUP_SIZE = 4;
export const GROUP_METHODS = ["mixed", "division"] as const;
export const GROUP_SIZES = ["4", "3", "2"] as const;
export const INTERVALS = ["6", "7", "8", "9", "10", "12", "15"] as const;
export const START_HOLE_CHOICES = ["one", "two"] as const;
export const LETTERS = ["A", "B", "C", "D", "E", "F"] as const;
export const START_HOLES = Array.from({ length: HOLE_COUNT }, (_, index) => String(index + 1));

export type GroupMethod = (typeof GROUP_METHODS)[number];

export const generateSchema = z.object({
  method: z.enum(GROUP_METHODS),
  size: z.enum(GROUP_SIZES),
  /** The two settings below are only used for tee times. */
  interval: z.enum(INTERVALS),
  startHoles: z.enum(START_HOLE_CHOICES),
});

export type GenerateValues = z.infer<typeof generateSchema>;

// Messages are keys from the "Validation" group in the messages files.
export const groupSchema = z.object({
  startHole: z.enum(START_HOLES as [string, ...string[]]),
  letter: z.enum(LETTERS),
  teeTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "timeRequired"),
});

export type GroupValues = z.infer<typeof groupSchema>;
