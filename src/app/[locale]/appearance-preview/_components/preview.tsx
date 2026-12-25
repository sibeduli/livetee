"use client";

import { useEffect, useLayoutEffect, useState } from "react";

import { SiteSettingsProvider } from "@/components/site-settings";
import { getHtmlAttributes } from "@/lib/appearance/html-attributes";
import { PREVIEW_READY, type PreviewMessage } from "@/lib/appearance/preview-message";

import { SamplePage } from "./sample-page";

/** Runs inside the frame on the Tampilan page. It applies unsaved settings to this frame only. */
export function Preview() {
  const [message, setMessage] = useState<PreviewMessage | null>(null);

  useEffect(() => {
    const onMessage = (event: MessageEvent<PreviewMessage>) => {
      if (event.origin === window.location.origin && event.data?.type === "appearance-preview") setMessage(event.data);
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage(PREVIEW_READY, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useLayoutEffect(() => {
    if (!message) return;
    const root = document.documentElement;
    const { data, style } = getHtmlAttributes(message.settings);
    for (const [name, value] of Object.entries({ ...data, "data-text-size": message.settings.textSize })) {
      root.setAttribute(name, value);
    }
    for (const [name, value] of Object.entries(style)) root.style.setProperty(name, value);
    root.classList.toggle("dark", message.mode === "dark");
    root.style.colorScheme = message.mode;
  }, [message]);

  if (!message) return null;

  return (
    <SiteSettingsProvider
      siteName={message.settings.siteName}
      courseName=""
      logoUrl={message.logoUrl}
      darkLogoUrl={message.darkLogoUrl}
      allowPersonalDisplay={message.settings.allowPersonalDisplay}
    >
      <SamplePage settings={message.settings} />
    </SiteSettingsProvider>
  );
}
