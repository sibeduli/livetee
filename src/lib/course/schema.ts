import { z } from "zod";

export const HOLE_COUNT = 18;
export const MAX_TEES = 6;
export const PAR_VALUES = ["3", "4", "5"] as const;

/** The three time zones of Indonesia. */
export const TIME_ZONES = { wib: "Asia/Jakarta", wita: "Asia/Makassar", wit: "Asia/Jayapura" } as const;
export type TimeZoneKey = keyof typeof TIME_ZONES;
export const TIME_ZONE_KEYS = Object.keys(TIME_ZONES) as [TimeZoneKey, ...TimeZoneKey[]];

// Messages are keys from the "Validation" group in the messages files.
export const courseSchema = z.object({
  name: z.string().trim().min(1, "courseNameRequired").max(60, "nameTooLong"),
  timeZone: z.enum(TIME_ZONE_KEYS),
  localRules: z.string().trim().max(3000, "textTooLong"),
  holes: z.array(z.object({ par: z.enum(PAR_VALUES) })).length(HOLE_COUNT),
  tees: z.array(z.object({ name: z.string().trim().min(1, "teeNameRequired").max(20, "nameTooLong") })).max(MAX_TEES),
});

export type CourseValues = z.infer<typeof courseSchema>;
