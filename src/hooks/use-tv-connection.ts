import { useCallback, useEffect, useRef, useState } from "react";

import { getCurrentSlide, type TvMessage } from "@/lib/tv/state";
import type { TvContent } from "@/server/tv";

const REFRESH_TIME = 15_000;
const TICK_TIME = 250;

interface TvConnectionOptions {
  /** A control page is not counted as a TV. */
  role: "tv" | "control";
  countSlides: (content: TvContent) => number;
  onGone: () => void;
}

/** Follows a screen live. Scores are loaded again every few seconds, and right after a lost connection returns. */
export function useTvConnection(initial: TvContent, { role, countSlides, onGone }: TvConnectionOptions) {
  const { code } = initial;
  const [content, setContent] = useState(initial);
  const [connected, setConnected] = useState(0);
  const [isOnline, setIsOnline] = useState(true);
  // The clock of a TV can be wrong, so time is counted from the server's clock.
  const [clock, setClock] = useState({ now: initial.serverTime, offset: null as number | null });
  const goneRef = useRef(onGone);

  useEffect(() => {
    goneRef.current = onGone;
  }, [onGone]);

  const receive = useCallback((next: Pick<TvContent, "state" | "serverTime"> & Partial<TvContent>) => {
    setContent((current) => ({ ...current, ...next }));
    setClock({ now: next.serverTime, offset: next.serverTime - Date.now() });
  }, []);

  useEffect(() => {
    let isStopped = false;
    const load = async () => {
      const response = await fetch(`/api/tv/${code}`, { cache: "no-store" }).catch(() => null);
      if (isStopped) return;
      if (response?.status === 404) goneRef.current();
      else if (response?.ok) receive((await response.json()) as TvContent);
      setIsOnline(response !== null);
    };

    const events = new EventSource(`/api/tv/${code}/events?role=${role}`);
    events.onopen = () => void load();
    events.onerror = () => setIsOnline(false);
    events.onmessage = ({ data }) => {
      const message = JSON.parse(data as string) as TvMessage;
      if (message.type === "gone") {
        events.close();
        goneRef.current();
      } else if (message.type === "reload") void load();
      else {
        setConnected(message.connected);
        receive({ state: message.state, serverTime: message.serverTime });
      }
    };

    const refresh = window.setInterval(load, REFRESH_TIME);
    const tick = window.setInterval(
      () =>
        setClock((current) => (current.offset === null ? current : { ...current, now: Date.now() + current.offset })),
      TICK_TIME,
    );
    return () => {
      isStopped = true;
      events.close();
      window.clearInterval(refresh);
      window.clearInterval(tick);
    };
  }, [code, role, receive]);

  const slideCount = countSlides(content);
  return { content, connected, isOnline, slideCount, slide: getCurrentSlide(content.state, slideCount, clock.now) };
}
