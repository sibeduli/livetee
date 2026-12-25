import { getDarkModeColor, getTextColor } from "./color";
import type { Appearance } from "./settings";

/** Turns the settings into attributes and variables on <html>. Components only read the variables in globals.css. */
export function getHtmlAttributes({ density, highContrast, animation, primaryColor }: Appearance) {
  const darkColor = getDarkModeColor(primaryColor);

  return {
    data: {
      "data-density": density,
      "data-contrast": highContrast ? "high" : "normal",
      "data-animation": animation,
    },
    style: {
      "--brand": primaryColor,
      "--brand-foreground": getTextColor(primaryColor),
      "--brand-dark": darkColor,
      "--brand-dark-foreground": getTextColor(darkColor),
    },
  };
}
