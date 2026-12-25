import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { hasUsers } from "@/server/first-admin";
import { getSession } from "@/server/session";

/** Staff go to their work, everyone else sees the scores. */
export default async function Page() {
  const [session, locale] = await Promise.all([getSession(), getLocale()]);
  if (session) redirect({ href: "/dashboard", locale });
  redirect({ href: hasUsers() ? "/leaderboard" : "/setup", locale });
}
