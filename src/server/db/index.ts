import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";

import * as schema from "./schema";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

function createDb() {
  const isBuild = process.env.NEXT_PHASE === "phase-production-build";
  const path = isBuild ? ":memory:" : (process.env.DATABASE_PATH ?? "./data/livetee.db");
  if (!isBuild) mkdirSync(dirname(path), { recursive: true });

  const client = new Database(path, { timeout: 5000 });
  client.pragma("journal_mode = WAL");
  client.pragma("foreign_keys = ON");

  return drizzle(client, { schema });
}

const globalForDb = globalThis as { db?: ReturnType<typeof createDb> };

export const db = globalForDb.db ?? createDb();
globalForDb.db = db;
