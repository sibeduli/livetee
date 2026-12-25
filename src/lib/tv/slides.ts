import { groupBy } from "@/lib/group-by";
import { type Ranked, rankRows } from "@/lib/leaderboard/rank";
import type { LeaderboardData, LeaderboardRow } from "@/server/leaderboard";
import type { PublicWinner } from "@/server/winners";

import { ROWS_PER_SLIDE } from "./state";

const WINNERS_PER_SLIDE = 6;

export type TvSlide =
  | { type: "winners"; page: number; pageCount: number; winners: PublicWinner[][] }
  | {
      type: "ranking";
      /** Null for everyone together. */
      divisionName: string | null;
      page: number;
      pageCount: number;
      rows: Ranked<LeaderboardRow>[];
    };

function split<Item>(items: Item[], size: number) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );
}

/** Winners first, then everyone, then each division. */
export function getSlides(data: LeaderboardData, winners: PublicWinner[], rowLimit: number): TvSlide[] {
  const options = { hasNet: data.hasNet, isFinished: data.status === "finished", roundCount: data.roundCount };
  const groups = [...groupBy(winners, ({ category, title }) => `${category} ${title}`).values()];
  const winnerSlides = split(groups, WINNERS_PER_SLIDE).map((page, index, pages) => ({
    type: "winners" as const,
    page: index + 1,
    pageCount: pages.length,
    winners: page,
  }));

  const rankings = [{ id: null, name: null }, ...data.divisions].flatMap(({ id, name }) => {
    const members = data.rows.filter((row) => (id === null || row.divisionId === id) && row.result.holesPlayed > 0);
    return split(rankRows(members, options).slice(0, rowLimit), ROWS_PER_SLIDE).map((rows, index, pages) => ({
      type: "ranking" as const,
      divisionName: name,
      page: index + 1,
      pageCount: pages.length,
      rows,
    }));
  });
  return [...winnerSlides, ...rankings];
}
