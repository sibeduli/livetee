import { getDarkModeColor, getTextColor } from "./color";
import type { Appearance } from "./settings";

/** Turns the settings into attributes and variables on <html>. Components only read the variables in globals.css. */
export function getHtmlAttributes(settings: Appearance) {
  const { primaryColor, primaryColorDark } = settings;
  const darkColor = primaryColorDark ?? getDarkModeColor(primaryColor);

  return {
    data: {
      "data-font": settings.font,
      "data-corners": settings.corners,
      "data-content-layout": settings.contentWidth,
      "data-density": settings.density,
      "data-contrast": settings.highContrast ? "high" : "normal",
      "data-animation": settings.animation,
    },
    style: {
      "--brand": primaryColor,
      "--brand-foreground": getTextColor(primaryColor),
      "--brand-dark": darkColor,
      "--brand-dark-foreground": getTextColor(darkColor),
    },
  };
}
