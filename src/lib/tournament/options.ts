export const STATUSES = ["draft", "open", "running", "finished"] as const;
export const PLAY_TYPES = ["individual", "scramble"] as const;
export const SCRAMBLE_LABELS = ["none", "bestBall", "foursome", "worstBall"] as const;
export const SCORINGS = ["strokePlay", "system36"] as const;
export const START_TYPES = ["shotgun", "teeTime"] as const;
export const DIVISION_METHODS = ["handicap", "system36"] as const;
export const TIE_BREAKS = ["playoff", "lastHoles", "lowerHandicap", "shared"] as const;

export type TournamentStatus = (typeof STATUSES)[number];
export type PlayType = (typeof PLAY_TYPES)[number];
export type ScrambleLabel = (typeof SCRAMBLE_LABELS)[number];
export type Scoring = (typeof SCORINGS)[number];
export type StartType = (typeof START_TYPES)[number];
export type DivisionMethod = (typeof DIVISION_METHODS)[number];
export type TieBreak = (typeof TIE_BREAKS)[number];

export const AWARD_CATEGORIES = ["bestGross", "gross", "net", "special"] as const;
export type AwardCategory = (typeof AWARD_CATEGORIES)[number];
