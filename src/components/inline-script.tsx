"use client";

export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      // biome-ignore lint/security/noDangerouslySetInnerHtml: required for pre-hydration boot script
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
