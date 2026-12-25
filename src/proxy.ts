import { NextRequest } from "next/server";

import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";

const handleLocale = createMiddleware(routing);

// Drops the browser language so first-time visitors get Indonesian. A saved language choice (cookie) still applies.
export default function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete("accept-language");
  return handleLocale(new NextRequest(request.url, { headers, method: request.method }));
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|icon|apple-icon|.*\\..*).*)",
};
