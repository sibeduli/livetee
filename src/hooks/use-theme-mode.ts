import { Monitor, Moon, Sun } from "lucide-react";

import { useIsSignedIn } from "@/components/account-preferences";
import type { ThemeMode } from "@/lib/preferences/theme";
import { savePreferencesAction } from "@/server/preference-actions";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

export const THEME_MODE_ICONS = { light: Sun, dark: Moon, system: Monitor };

export function useThemeMode() {
  const isSignedIn = useIsSignedIn();
  const themeMode = usePreferencesStore((state) => state.values.theme_mode);
  const setPreference = usePreferencesStore((state) => state.setPreference);

  const setThemeMode = (value: ThemeMode) => {
    setPreference("theme_mode", value);
    if (isSignedIn) void savePreferencesAction({ themeMode: value });
  };

  return { themeMode, setThemeMode };
}
