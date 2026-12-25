import { Monitor, Moon, Sun } from "lucide-react";
import { useShallow } from "zustand/react/shallow";

import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

export const THEME_MODE_ICONS = { light: Sun, dark: Moon, system: Monitor };

export function useThemeMode() {
  return usePreferencesStore(
    useShallow((state) => ({ themeMode: state.values.theme_mode, setPreference: state.setPreference })),
  );
}
