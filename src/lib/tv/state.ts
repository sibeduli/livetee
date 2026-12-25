export const SECONDS_VALUES = ["5", "10", "15", "20", "30", "60"] as const;
export const ROW_LIMIT_VALUES = ["10", "20", "50", "200"] as const;
export const ROWS_PER_SLIDE = 10;

/** What a TV needs to know which slide is on. It is the same for every device, so they stay in step. */
export interface TvState {
  secondsPerSlide: number;
  isPlaying: boolean;
  slide: number;
  slideAt: number;
  rowLimit: number;
}

export function getCurrentSlide(state: TvState, slideCount: number, now: number) {
  if (slideCount === 0) return 0;
  const passed = state.isPlaying ? Math.max(0, Math.floor((now - state.slideAt) / (state.secondsPerSlide * 1000))) : 0;
  return (state.slide + passed) % slideCount;
}

/** Messages from the server to TVs and control pages. */
export type TvMessage =
  | { type: "state"; state: TvState; serverTime: number; connected: number }
  /** The event on the screen changed, so everything must be loaded again. */
  | { type: "reload" }
  /** The link was replaced or the screen was deleted. */
  | { type: "gone" };
