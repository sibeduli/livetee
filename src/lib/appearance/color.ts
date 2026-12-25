const LIGHT_BACKGROUND = "#ffffff";
const DARK_SURFACE = "#171717";
const BLACK = "#000000";

/** The lowest contrast that people with normal eyesight can read comfortably (WCAG AA). */
const READABLE_CONTRAST = 4.5;

function toChannels(hex: string) {
  return [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
}

function getLuminance(hex: string) {
  const [red, green, blue] = toChannels(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function getContrast(first: string, second: string) {
  const [lighter, darker] = [getLuminance(first), getLuminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

export const isReadableOnLight = (hex: string) => getContrast(hex, LIGHT_BACKGROUND) >= READABLE_CONTRAST;

/** Black or white, whichever is easier to read on the color. One of them always passes WCAG AA. */
export function getTextColor(hex: string) {
  return getContrast(hex, LIGHT_BACKGROUND) >= getContrast(hex, BLACK) ? LIGHT_BACKGROUND : BLACK;
}

/** Lightens a color step by step until it can be read on dark surfaces. */
export function getDarkModeColor(hex: string) {
  const channels = toChannels(hex);
  for (let step = 0; step <= 20; step++) {
    const mixed = `#${channels
      .map((channel) =>
        Math.round(channel + (255 - channel) * (step / 20))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")}`;
    if (getContrast(mixed, DARK_SURFACE) >= READABLE_CONTRAST) return mixed;
  }
  return LIGHT_BACKGROUND;
}
