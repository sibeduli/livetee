import { z } from "zod";

/** Selects cannot hold an empty value, so this stands for "nothing chosen". */
export const NO_TOURNAMENT = "none";

export const screenSchema = z.object({
  name: z.string().trim().min(1, "screenNameRequired").max(40, "nameTooLong"),
  tournamentId: z.string().max(40),
});

export type ScreenValues = z.infer<typeof screenSchema>;

export const toTournamentId = (value: string) => (value === NO_TOURNAMENT ? null : value);
