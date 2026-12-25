import { z } from "zod";

import { TEXT_SIZE_VALUES } from "@/lib/preferences/text-size";

export const DENSITY_VALUES = ["compact", "default", "spacious"] as const;
export const ANIMATION_VALUES = ["normal", "reduced", "off"] as const;

export const PRIMARY_COLORS = {
  golfGreen: "#15803d",
  teal: "#0f766e",
  blue: "#1d4ed8",
  navy: "#1e3a8a",
  purple: "#6d28d9",
  maroon: "#9f1239",
  orange: "#c2410c",
  black: "#262626",
} as const;

// Messages are keys from the "Validation" group in the messages files.
export const appearanceSchema = z.object({
  siteName: z.string().trim().min(1, "siteNameRequired").max(40, "nameTooLong"),
  logoId: z.string().nullable(),
  primaryColor: z.string().regex(/^#[0-9a-f]{6}$/i, "colorInvalid"),
  textSize: z.enum(TEXT_SIZE_VALUES),
  density: z.enum(DENSITY_VALUES),
  highContrast: z.boolean(),
  animation: z.enum(ANIMATION_VALUES),
});

export type Appearance = z.infer<typeof appearanceSchema>;

type PresetValues = Pick<Appearance, "textSize" | "density" | "highContrast" | "animation">;

export const PRESETS = {
  standard: { textSize: "100", density: "default", highContrast: false, animation: "normal" },
  readable: { textSize: "125", density: "spacious", highContrast: true, animation: "reduced" },
  compact: { textSize: "100", density: "compact", highContrast: false, animation: "normal" },
} satisfies Record<string, PresetValues>;

export type PresetId = keyof typeof PRESETS;
export const PRESET_IDS = Object.keys(PRESETS) as PresetId[];

export const DEFAULT_APPEARANCE: Appearance = {
  siteName: "Live Scoring Golf",
  logoId: null,
  primaryColor: PRIMARY_COLORS.golfGreen,
  ...PRESETS.standard,
};

/** Reads saved settings one by one, so a missing or damaged value falls back to its default. */
export function parseAppearance(saved: unknown): Appearance {
  const values = (typeof saved === "object" && saved !== null ? saved : {}) as Record<string, unknown>;
  const entries = Object.entries(appearanceSchema.shape).map(([key, schema]) => {
    const parsed = schema.safeParse(values[key]);
    return [key, parsed.success ? parsed.data : DEFAULT_APPEARANCE[key as keyof Appearance]];
  });
  return Object.fromEntries(entries) as Appearance;
}

export function findPreset(settings: PresetValues) {
  return PRESET_IDS.find((id) =>
    Object.entries(PRESETS[id]).every(([key, value]) => settings[key as keyof PresetValues] === value),
  );
}

export const getImageUrl = (id: string) => `/api/images/${id}`;
