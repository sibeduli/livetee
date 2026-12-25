"use server";

import { cookies } from "next/headers";

import type { Locale } from "next-intl";
import { z } from "zod";

import { routing } from "@/i18n/routing";
import { TEXT_SIZE_VALUES } from "@/lib/preferences/text-size";
import { THEME_MODE_VALUES } from "@/lib/preferences/theme";

import { type AccountPreferences, getAccountPreferences, saveAccountPreferences } from "./preferences";
import { getSession } from "./session";

const preferencesSchema = z
  .object({
    themeMode: z.enum(THEME_MODE_VALUES),
    textSize: z.enum(TEXT_SIZE_VALUES),
    locale: z.enum(routing.locales),
  })
  .partial();

export async function savePreferencesAction(values: Partial<AccountPreferences>) {
  const session = await getSession();
  const parsed = preferencesSchema.safeParse(values);
  if (session && parsed.success) saveAccountPreferences(session.user.id, parsed.data);
}

/** The language saved in the account, unless the visitor already chose one on this device. */
export async function getAccountLocaleAction(): Promise<Locale | undefined> {
  if ((await cookies()).has("NEXT_LOCALE")) return undefined;
  const session = await getSession();
  return (session && getAccountPreferences(session.user.id)?.locale) || undefined;
}
