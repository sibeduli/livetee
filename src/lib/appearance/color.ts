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
export const isReadableOnDark = (hex: string) => getContrast(hex, DARK_SURFACE) >= READABLE_CONTRAST;

/** Black or white, whichever is easier to read on the color. One of them always passes WCAG AA. */
export function getTextColor(hex: string) {
  return getContrast(hex, LIGHT_BACKGROUND) >= getContrast(hex, BLACK) ? LIGHT_BACKGROUND : BLACK;
}

/** The same color with another brightness (0 to 1). Hue and strength stay the same. */
function withLightness(hex: string, getLightness: (current: number) => number) {
  const [red, green, blue] = toChannels(hex).map((channel) => channel / 255);
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const range = max - min;
  const current = (max + min) / 2;
  const saturation = range === 0 ? 0 : range / (1 - Math.abs(2 * current - 1));

  let hue = 0;
  if (range !== 0 && max === red) hue = ((green - blue) / range + 6) % 6;
  else if (range !== 0 && max === green) hue = (blue - red) / range + 2;
  else if (range !== 0) hue = (red - green) / range + 4;

  const lightness = getLightness(current);
  const strength = saturation * Math.min(lightness, 1 - lightness);
  const toHex = (offset: number) => {
    const position = (offset + hue * 2) % 12;
    const value = lightness - strength * Math.max(-1, Math.min(position - 3, 9 - position, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${toHex(0)}${toHex(8)}${toHex(4)}`;
}

/** Makes a color brighter, step by step, until it can be read on dark surfaces. */
export function getDarkModeColor(hex: string) {
  for (let step = 0; step <= 50; step++) {
    const brighter = step === 0 ? hex : withLightness(hex, (lightness) => lightness + (1 - lightness) * (step / 50));
    if (isReadableOnDark(brighter)) return brighter;
  }
  return LIGHT_BACKGROUND;
}
