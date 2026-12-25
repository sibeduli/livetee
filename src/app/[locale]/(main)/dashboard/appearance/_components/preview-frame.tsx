import { useEffect, useRef, useState } from "react";

import { useLocale, useTranslations } from "next-intl";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { THEME_MODE_ICONS } from "@/hooks/use-theme-mode";
import { getPathname } from "@/i18n/navigation";
import { PREVIEW_READY, type PreviewMessage } from "@/lib/appearance/preview-message";
import type { Appearance } from "@/lib/appearance/settings";
import type { ResolvedThemeMode } from "@/lib/preferences/theme";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

const MODES = ["light", "dark"] as const;

interface PreviewFrameProps {
  settings: Appearance;
  logoUrl: string | null;
  darkLogoUrl: string | null;
}

export function PreviewFrame({ settings, logoUrl, darkLogoUrl }: PreviewFrameProps) {
  const t = useTranslations("Appearance");
  const tTheme = useTranslations("Theme");
  const locale = useLocale();
  const frame = useRef<HTMLIFrameElement>(null);
  const currentMode = usePreferencesStore((state) => state.resolvedThemeMode);
  const [chosenMode, setChosenMode] = useState<ResolvedThemeMode | null>(null);
  const mode = chosenMode ?? currentMode;

  useEffect(() => {
    const message: PreviewMessage = { type: "appearance-preview", settings, logoUrl, darkLogoUrl, mode };
    const send = () => frame.current?.contentWindow?.postMessage(message, window.location.origin);
    const onReady = (event: MessageEvent) => {
      if (event.source === frame.current?.contentWindow && event.data === PREVIEW_READY) send();
    };

    send();
    window.addEventListener("message", onReady);
    return () => window.removeEventListener("message", onReady);
  }, [settings, logoUrl, darkLogoUrl, mode]);

  return (
    <div className="flex h-full flex-col gap-3">
      <ToggleGroup
        type="single"
        variant="outline"
        aria-label={tTheme("label")}
        value={mode}
        onValueChange={(value) => value && setChosenMode(value as ResolvedThemeMode)}
      >
        {MODES.map((value) => {
          const Icon = THEME_MODE_ICONS[value];
          return (
            <ToggleGroupItem key={value} value={value}>
              <Icon />
              {tTheme(value)}
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
      <iframe
        ref={frame}
        title={t("preview")}
        src={getPathname({ href: "/appearance-preview", locale })}
        className="bg-background min-h-0 w-full flex-1 rounded-xl border"
      />
    </div>
  );
}
