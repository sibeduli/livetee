import { getTvContent } from "@/server/tv";

/** Fresh scores for a TV that is already open. */
export async function GET(_request: Request, { params }: RouteContext<"/api/tv/[code]">) {
  const content = getTvContent((await params).code);
  if (!content) return new Response(null, { status: 404 });
  return Response.json(content, { headers: { "Cache-Control": "no-store" } });
}
