import type { TvMessage } from "@/lib/tv/state";
import { findScreenByCode, getStateMessage, sendState } from "@/server/tv";
import { listen } from "@/server/tv-channel";

/** Keeps the connection open through web servers that close quiet connections. */
const HEARTBEAT_TIME = 20_000;

export async function GET(request: Request, { params }: RouteContext<"/api/tv/[code]/events">) {
  const screen = findScreenByCode((await params).code);
  // 204 tells the browser to stop reconnecting.
  if (!screen) return new Response(null, { status: 204 });
  const isTv = new URL(request.url).searchParams.get("role") !== "control";
  const encoder = new TextEncoder();
  let stop: () => void = () => undefined;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const write = (text: string) => {
        try {
          controller.enqueue(encoder.encode(text));
        } catch {
          stop();
        }
      };
      const send = (message: TvMessage) => write(`data: ${JSON.stringify(message)}\n\n`);
      const close = () => {
        stop();
        controller.close();
      };
      const stopListening = listen(screen.id, { send, close, isTv });
      const heartbeat = setInterval(() => write(": still here\n\n"), HEARTBEAT_TIME);

      stop = () => {
        stop = () => undefined;
        clearInterval(heartbeat);
        stopListening();
        if (isTv) sendState(screen.id);
      };
      request.signal.addEventListener("abort", () => stop());
      if (isTv) sendState(screen.id);
      else send(getStateMessage(screen));
    },
    cancel: () => stop(),
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
