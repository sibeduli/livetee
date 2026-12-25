import { useState } from "react";

import type { ScoreEntry } from "@/lib/score/schema";
import type { ScoreSheetData } from "@/server/score-entry";

const getKey = (unitId: string, hole: number) => `${unitId}:${hole}`;

/** Keeps changed scores on the page until the server has them, also for other holes. */
export function useScoreDrafts(saved: ScoreSheetData["scores"]) {
  const [drafts, setDrafts] = useState<Record<string, ScoreEntry>>({});
  const savedStrokes = new Map(saved.map(({ unitId, hole, strokes }) => [getKey(unitId, hole), strokes]));

  return {
    entries: Object.values(drafts),
    getStrokes: (unitId: string, hole: number) => {
      const key = getKey(unitId, hole);
      return key in drafts ? drafts[key].strokes : (savedStrokes.get(key) ?? null);
    },
    setStrokes: (unitId: string, hole: number, strokes: number | null) => {
      const key = getKey(unitId, hole);
      setDrafts(({ [key]: _old, ...others }) =>
        strokes === (savedStrokes.get(key) ?? null) ? others : { ...others, [key]: { unitId, hole, strokes } },
      );
    },
    clear: () => setDrafts({}),
  };
}
