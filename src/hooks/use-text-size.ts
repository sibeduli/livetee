import { useIsSignedIn } from "@/components/account-preferences";
import type { TextSize } from "@/lib/preferences/text-size";
import { savePreferencesAction } from "@/server/preference-actions";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

export function useTextSize() {
  const isSignedIn = useIsSignedIn();
  const textSize = usePreferencesStore((state) => state.values.text_size);
  const setPreference = usePreferencesStore((state) => state.setPreference);

  const setTextSize = (value: TextSize) => {
    setPreference("text_size", value);
    if (isSignedIn) void savePreferencesAction({ textSize: value });
  };

  return { textSize, setTextSize };
}
