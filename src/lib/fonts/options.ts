export const FONT_NAMES = {
  geist: "Geist",
  inter: "Inter",
  notoSans: "Noto Sans",
  nunitoSans: "Nunito Sans",
  publicSans: "Public Sans",
} as const;

export type FontKey = keyof typeof FONT_NAMES;
export const FONT_KEYS = Object.keys(FONT_NAMES) as [FontKey, ...FontKey[]];
