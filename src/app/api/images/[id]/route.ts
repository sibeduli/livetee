import { getImage } from "@/server/appearance";

export async function GET(_request: Request, { params }: RouteContext<"/api/images/[id]">) {
  const image = getImage((await params).id);
  if (!image) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.mimeType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
