import { eq } from "drizzle-orm";
import type { Locale } from "next-intl";

import type { TextSize } from "@/lib/preferences/text-size";
import type { ThemeMode } from "@/lib/preferences/theme";

import { db } from "./db";
import { userPreference } from "./db/schema";

export interface AccountPreferences {
  themeMode: ThemeMode | null;
  textSize: TextSize | null;
  locale: Locale | null;
}

export function getAccountPreferences(userId: string) {
  return db.select().from(userPreference).where(eq(userPreference.userId, userId)).get() as
    | AccountPreferences
    | undefined;
}

export function saveAccountPreferences(userId: string, values: Partial<AccountPreferences>) {
  if (Object.keys(values).length === 0) return;
  db.insert(userPreference)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: userPreference.userId, set: values })
    .run();
}
