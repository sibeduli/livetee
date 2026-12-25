import { cache } from "react";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { type PageId, pages } from "@/config/navigation";

import { auth } from "./auth";
import { getViewablePages } from "./roles";

export const getSession = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.banned ? null : session;
});

// Next.js cannot tell the language inside a server action, so these redirects leave it to src/proxy.ts.
export async function requireUser() {
  const session = await getSession();
  if (!session) return redirect("/login");
  if (session.user.mustChangePassword) return redirect("/change-password");
  return session.user;
}

/** The dashboard is the start page, so roles without it are sent to the first page they can view. */
export async function requirePageAccess(pageId: PageId) {
  const user = await requireUser();
  const viewablePages = getViewablePages(user.role);
  if (viewablePages.includes(pageId)) return user;

  const startPage = pageId === "dashboard" && pages.find((page) => viewablePages.includes(page.id));
  return redirect(startPage ? startPage.url : "/unauthorized");
}
