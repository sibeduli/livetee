import type { SQL } from "drizzle-orm";

import type { Transaction } from "./accounts";
import { score } from "./db/schema";

/** What can go wrong when saving something that scores may depend on. */
export type SaveError = "failed" | "hasScores" | null;

export const hasScores = (tx: Transaction, condition: SQL) =>
  tx.select({ id: score.id }).from(score).where(condition).limit(1).get() !== undefined;
