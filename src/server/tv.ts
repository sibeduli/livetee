import { asc, eq } from "drizzle-orm";

import type { TvMessage, TvState } from "@/lib/tv/state";

import { db } from "./db";
import { tournament, tvScreen } from "./db/schema";
import { getLeaderboard } from "./leaderboard";
import { broadcast, countTvs } from "./tv-channel";
import { listPublicWinners } from "./winners";
import { randomBytes, randomUUID } from "node:crypto";

type Screen = typeof tvScreen.$inferSelect;

/** Long enough that nobody can guess it. */
const newCode = () => randomBytes(9).toString("base64url");

const toState = ({ secondsPerSlide, isPlaying, slide, slideAt, rowLimit }: Screen): TvState => ({
  secondsPerSlide,
  isPlaying,
  slide,
  slideAt: slideAt.getTime(),
  rowLimit,
});

export const getStateMessage = (screen: Screen): TvMessage => ({
  type: "state",
  state: toState(screen),
  serverTime: Date.now(),
  connected: countTvs(screen.id),
});

const findScreen = (id: string) => db.select().from(tvScreen).where(eq(tvScreen.id, id)).get();
export const findScreenByCode = (code: string) => db.select().from(tvScreen).where(eq(tvScreen.code, code)).get();

export function sendState(id: string) {
  const screen = findScreen(id);
  if (screen) broadcast(id, getStateMessage(screen));
}

export const listScreens = () =>
  db
    .select({ screen: tvScreen, tournamentName: tournament.name })
    .from(tvScreen)
    .leftJoin(tournament, eq(tournament.id, tvScreen.tournamentId))
    .orderBy(asc(tvScreen.name))
    .all()
    .map(({ screen, tournamentName }) => ({
      id: screen.id,
      name: screen.name,
      tournamentName,
      connected: countTvs(screen.id),
    }));

export type ScreenRow = ReturnType<typeof listScreens>[number];

/** What is on the screen. Drafts are not shown. */
function getContent(screen: Screen) {
  const leaderboard = screen.tournamentId ? getLeaderboard(screen.tournamentId) : null;
  const winners =
    leaderboard?.status === "finished" && screen.tournamentId ? listPublicWinners(screen.tournamentId) : [];
  return { leaderboard, winners, state: toState(screen), serverTime: Date.now() };
}

export function getTvContent(code: string) {
  const screen = findScreenByCode(code);
  return screen ? { code: screen.code, ...getContent(screen) } : null;
}

export type TvContent = NonNullable<ReturnType<typeof getTvContent>>;

export function getScreenControl(id: string) {
  const screen = findScreen(id);
  if (!screen) return null;
  return {
    id: screen.id,
    name: screen.name,
    code: screen.code,
    tournamentId: screen.tournamentId,
    connected: countTvs(screen.id),
    ...getContent(screen),
  };
}

export type ScreenControl = NonNullable<ReturnType<typeof getScreenControl>>;

export function createScreen(name: string, tournamentId: string | null) {
  const id = randomUUID();
  db.insert(tvScreen)
    .values({
      id,
      name,
      code: newCode(),
      tournamentId,
      rowLimit: 20,
      secondsPerSlide: 10,
      isPlaying: true,
      slide: 0,
      slideAt: new Date(),
    })
    .run();
  return id;
}

export type ScreenChange = Partial<Pick<Screen, "isPlaying" | "secondsPerSlide" | "rowLimit" | "tournamentId">>;

/** The slide that is on now is sent along, so a change never makes the TV jump. */
export function changeScreen(id: string, slide: number, change: ScreenChange) {
  const isOtherContent = change.tournamentId !== undefined || change.rowLimit !== undefined;
  const { changes } = db
    .update(tvScreen)
    .set({ ...change, slide: isOtherContent ? 0 : slide, slideAt: new Date() })
    .where(eq(tvScreen.id, id))
    .run();
  if (changes === 0) return false;
  if (change.tournamentId !== undefined) broadcast(id, { type: "reload" });
  sendState(id);
  return true;
}

export function replaceCode(id: string) {
  const { changes } = db.update(tvScreen).set({ code: newCode() }).where(eq(tvScreen.id, id)).run();
  if (changes > 0) broadcast(id, { type: "gone" });
  return changes > 0;
}

export function deleteScreen(id: string) {
  const { changes } = db.delete(tvScreen).where(eq(tvScreen.id, id)).run();
  if (changes > 0) broadcast(id, { type: "gone" });
  return changes > 0;
}
