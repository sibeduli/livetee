import type { TvMessage } from "@/lib/tv/state";

interface Listener {
  send: (message: TvMessage) => void;
  close: () => void;
  /** Control pages listen too, but are not counted as a TV. */
  isTv: boolean;
}

/** Open connections per screen. This works because exactly one app instance runs. */
const globalForTv = globalThis as { tvListeners?: Map<string, Set<Listener>> };
if (!globalForTv.tvListeners) {
  globalForTv.tvListeners = new Map();
  // The server waits for open connections before it stops, so TVs are let go first. They reconnect by themselves.
  for (const signal of ["SIGTERM", "SIGINT"] as const) process.once(signal, closeAll);
}
const listeners = globalForTv.tvListeners;

function closeAll() {
  for (const screen of listeners.values()) {
    for (const listener of [...screen]) listener.close();
  }
}

export const countTvs = (screenId: string) =>
  [...(listeners.get(screenId) ?? [])].filter((listener) => listener.isTv).length;

export function broadcast(screenId: string, message: TvMessage) {
  for (const listener of [...(listeners.get(screenId) ?? [])]) {
    listener.send(message);
    if (message.type === "gone") listener.close();
  }
}

export function listen(screenId: string, listener: Listener) {
  const current = listeners.get(screenId) ?? new Set();
  current.add(listener);
  listeners.set(screenId, current);
  return () => {
    current.delete(listener);
    if (current.size === 0) listeners.delete(screenId);
  };
}
