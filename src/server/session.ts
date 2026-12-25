import { cache } from "react";

import { headers } from "next/headers";

import { getLocale } from "next-intl/server";

import { type PageId, pages } from "@/config/navigation";
import { redirect } from "@/i18n/navigation";

import { auth } from "./auth";
import { getViewablePages } from "./roles";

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

/** The dashboard is the start page, so roles without it are sent to the first page they can view. */
export async function requirePageAccess(pageId: PageId) {
  const user = await requireUser();
  const viewablePages = getViewablePages(user.role);
  if (viewablePages.includes(pageId)) return user;

  const startPage = pageId === "dashboard" && pages.find((page) => viewablePages.includes(page.id));
  return redirect({ href: startPage ? startPage.url : "/unauthorized", locale: await getLocale() });
}
