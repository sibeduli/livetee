import { z } from "zod";

import { FONT_KEYS } from "@/lib/fonts/options";
import { TEXT_SIZE_VALUES } from "@/lib/preferences/text-size";

export const DENSITY_VALUES = ["compact", "default", "spacious"] as const;
export const ANIMATION_VALUES = ["normal", "reduced", "off"] as const;
export const CORNER_VALUES = ["square", "default", "round"] as const;
export const CONTENT_WIDTH_VALUES = ["centered", "full-width"] as const;
export const MAX_FOOTER_LINKS = 5;

/** Settings that point to an uploaded image. */
export const IMAGE_KEYS = ["logoId", "darkLogoId", "faviconId"] as const;
export type ImageKey = (typeof IMAGE_KEYS)[number];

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

const colorSchema = z.string().regex(/^#[0-9a-f]{6}$/i, "colorInvalid");
export const isColor = (value: string) => colorSchema.safeParse(value).success;

// Messages are keys from the "Validation" group in the messages files.
export const appearanceSchema = z.object({
  siteName: z.string().trim().min(1, "siteNameRequired").max(40, "nameTooLong"),
  logoId: z.string().nullable(),
  darkLogoId: z.string().nullable(),
  faviconId: z.string().nullable(),
  primaryColor: colorSchema,
  /** Null means that the system works it out from the main color. */
  primaryColorDark: colorSchema.nullable(),
  font: z.enum(FONT_KEYS),
  corners: z.enum(CORNER_VALUES),
  collapsibleSidebar: z.boolean(),
  contentWidth: z.enum(CONTENT_WIDTH_VALUES),
  breadcrumbs: z.boolean(),
  footerText: z.string().trim().max(200, "textTooLong"),
  footerLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1, "linkLabelRequired").max(40, "textTooLong"),
        url: z.url({ protocol: /^https?$/, error: "urlInvalid" }).max(300, "textTooLong"),
      }),
    )
    .max(MAX_FOOTER_LINKS),
  textSize: z.enum(TEXT_SIZE_VALUES),
  density: z.enum(DENSITY_VALUES),
  highContrast: z.boolean(),
  animation: z.enum(ANIMATION_VALUES),
  allowPersonalDisplay: z.boolean(),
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
  darkLogoId: null,
  faviconId: null,
  primaryColor: PRIMARY_COLORS.golfGreen,
  primaryColorDark: null,
  font: "geist",
  corners: "default",
  collapsibleSidebar: true,
  contentWidth: "centered",
  breadcrumbs: false,
  footerText: "",
  footerLinks: [],
  allowPersonalDisplay: true,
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
