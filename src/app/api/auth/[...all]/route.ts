import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/server/auth";

// Only sign-in and sign-out are reachable from the browser. Everything else goes through checked server code.
const ALLOWED_PATHS = ["/api/auth/sign-in/email", "/api/auth/sign-out"];
const handler = toNextJsHandler(auth);

export function POST(request: Request) {
  if (!ALLOWED_PATHS.includes(new URL(request.url).pathname)) return new Response(null, { status: 404 });
  return handler.POST(request);
}
