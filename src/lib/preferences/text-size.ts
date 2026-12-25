export const TEXT_SIZE_VALUES = ["100", "110", "125", "140"] as const;
export type TextSize = (typeof TEXT_SIZE_VALUES)[number];
