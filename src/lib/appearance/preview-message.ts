import type { ResolvedThemeMode } from "@/lib/preferences/theme";

import type { Appearance } from "./settings";

export const PREVIEW_READY = "appearance-preview-ready";

export interface PreviewMessage {
  type: "appearance-preview";
  settings: Appearance;
  logoUrl: string | null;
  darkLogoUrl: string | null;
  mode: ResolvedThemeMode;
}
