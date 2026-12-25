"use client";

import { createContext, type ReactNode, use, useLayoutEffect } from "react";

import { useSiteSettings } from "@/components/site-settings";
import type { AccountPreferences } from "@/server/preferences";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

const SignedInContext = createContext(false);

export const useIsSignedIn = () => use(SignedInContext);

/** Applies the display settings saved in the account, so they follow the user to every device. */
export function AccountPreferencesProvider({ saved, children }: { saved?: AccountPreferences; children: ReactNode }) {
  const setPreference = usePreferencesStore((state) => state.setPreference);
  const isSynced = usePreferencesStore((state) => state.isSynced);
  const { allowPersonalDisplay } = useSiteSettings();
  const themeMode = allowPersonalDisplay && saved?.themeMode;
  const textSize = allowPersonalDisplay && saved?.textSize;

  useLayoutEffect(() => {
    if (!isSynced) return;
    if (themeMode) setPreference("theme_mode", themeMode);
    if (textSize) setPreference("text_size", textSize);
  }, [isSynced, themeMode, textSize, setPreference]);

  return <SignedInContext value>{children}</SignedInContext>;
}
