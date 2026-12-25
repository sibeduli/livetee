import { z } from "zod";

import { DIVISION_METHODS, PLAY_TYPES, SCORINGS, SCRAMBLE_LABELS, START_TYPES, STATUSES, TIE_BREAKS } from "./options";

export const MAX_ROUNDS = 10;
export const MAX_DIVISIONS = 20;
const MAX_HANDICAP = 54;

// Messages are keys from the "Validation" group in the messages files.
const handicapSchema = z
  .string()
  .trim()
  .refine((value) => value === "" || (/^\d{1,2}$/.test(value) && Number(value) <= MAX_HANDICAP), "handicapInvalid");

const roundSchema = z.object({
  /** Empty for a round that is not saved yet. */
  id: z.string(),
  date: z.iso.date("dateRequired"),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "timeRequired"),
});

const divisionSchema = z.object({
  /** Empty for a division that is not saved yet. */
  id: z.string(),
  name: z.string().trim().min(1, "divisionNameRequired").max(30, "nameTooLong"),
  minHandicap: handicapSchema,
  maxHandicap: handicapSchema,
});

type Division = z.infer<typeof divisionSchema>;

const hasRange = ({ minHandicap, maxHandicap }: Division) => minHandicap !== "" && maxHandicap !== "";

function findDivisionProblem(division: Division, others: Division[]) {
  const { name, minHandicap, maxHandicap } = division;
  if (others.some((other) => other.name.toLowerCase() === name.toLowerCase())) {
    return { field: "name", message: "divisionNameUsedTwice" };
  }
  if ((minHandicap === "") !== (maxHandicap === "")) {
    return { field: minHandicap === "" ? "minHandicap" : "maxHandicap", message: "handicapRangeIncomplete" };
  }
  if (!hasRange(division)) return null;
  if (Number(minHandicap) > Number(maxHandicap)) return { field: "maxHandicap", message: "handicapRangeReversed" };

  const overlaps = others.some(
    (other) =>
      hasRange(other) &&
      Number(other.minHandicap) <= Number(maxHandicap) &&
      Number(minHandicap) <= Number(other.maxHandicap),
  );
  return overlaps ? { field: "minHandicap", message: "handicapRangeOverlap" } : null;
}

export const tournamentSchema = z
  .object({
    name: z.string().trim().min(1, "tournamentNameRequired").max(80, "nameTooLong"),
    status: z.enum(STATUSES),
    playType: z.enum(PLAY_TYPES),
    scrambleLabel: z.enum(SCRAMBLE_LABELS),
    scoring: z.enum(SCORINGS),
    startType: z.enum(START_TYPES),
    divisionMethod: z.enum(DIVISION_METHODS),
    tieBreak: z.enum(TIE_BREAKS),
    rounds: z.array(roundSchema).min(1).max(MAX_ROUNDS),
    divisions: z
      .array(divisionSchema)
      .max(MAX_DIVISIONS)
      .superRefine((divisions, context) => {
        divisions.forEach((division, index) => {
          const problem = findDivisionProblem(
            division,
            divisions.filter((_, otherIndex) => otherIndex !== index),
          );
          if (problem) context.addIssue({ code: "custom", path: [index, problem.field], message: problem.message });
        });
      }),
  })
  // Settings that do not fit the way of playing are put back, so they can never cause wrong results.
  .transform((values) =>
    values.playType === "scramble"
      ? { ...values, scoring: "strokePlay" as const, divisionMethod: "handicap" as const }
      : { ...values, scrambleLabel: "none" as const },
  );

export type TournamentValues = z.input<typeof tournamentSchema>;

export const newRound = () => ({ id: "", date: "", startTime: "07:00" });
export const newDivision = () => ({ id: "", name: "", minHandicap: "", maxHandicap: "" });

export const NEW_TOURNAMENT: TournamentValues = {
  name: "",
  status: "draft",
  playType: "individual",
  scrambleLabel: "none",
  scoring: "strokePlay",
  startType: "shotgun",
  divisionMethod: "handicap",
  tieBreak: "playoff",
  rounds: [newRound()],
  divisions: [],
};
