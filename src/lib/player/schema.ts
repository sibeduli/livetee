import { z } from "zod";

export const GENDERS = ["none", "male", "female"] as const;

/** Selects cannot hold an empty value, so this stands for "nothing chosen". */
export const NONE = "none";

const MIN_HANDICAP = -10;
const MAX_HANDICAP = 54;

/** Reads 12, 12.4, 12,4 and +2 (better than par, stored as -2). Returns undefined when it is not a handicap. */
export function parseHandicap(text: string) {
  const value = text.trim().replace(",", ".");
  if (value === "") return null;
  if (!/^[+-]?\d{1,2}(\.\d)?$/.test(value)) return undefined;

  const number = value.startsWith("+") ? -Number(value.slice(1)) : Number(value);
  return number >= MIN_HANDICAP && number <= MAX_HANDICAP ? number : undefined;
}

export function formatHandicap(handicap: number | null) {
  if (handicap === null) return "";
  return handicap < 0 ? `+${-handicap}` : String(handicap);
}

// Messages are keys from the "Validation" group in the messages files.
export const playerSchema = z.object({
  name: z.string().trim().min(1, "playerNameRequired").max(80, "nameTooLong"),
  handicap: z.string().refine((value) => parseHandicap(value) !== undefined, "playerHandicapInvalid"),
  gender: z.enum(GENDERS),
  teeName: z.string().max(20),
  divisionId: z.string().max(40),
  teamName: z.string().trim().max(40, "nameTooLong"),
});

export type PlayerValues = z.infer<typeof playerSchema>;

export const NEW_PLAYER: PlayerValues = {
  name: "",
  handicap: "",
  gender: "none",
  teeName: NONE,
  divisionId: NONE,
  teamName: "",
};
