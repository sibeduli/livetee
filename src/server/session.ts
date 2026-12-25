import { cache } from "react";

import { headers } from "next/headers";

import { getLocale } from "next-intl/server";

import { canViewPage, type PageId } from "@/config/navigation";
import { redirect } from "@/i18n/navigation";

import { auth } from "./auth";

export const getSession = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.banned ? null : session;
});

export async function requireUser() {
  const session = await getSession();
  if (!session) return redirect({ href: "/login", locale: await getLocale() });
  if (session.user.mustChangePassword) return redirect({ href: "/change-password", locale: await getLocale() });
  return session.user;
}

export async function requirePageAccess(pageId: PageId) {
  const user = await requireUser();
  if (!canViewPage(user.role, pageId)) redirect({ href: "/unauthorized", locale: await getLocale() });
  return user;
}
