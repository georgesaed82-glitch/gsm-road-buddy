import { useSyncExternalStore } from "react";

/** One shared "which player is open" value, so only one TikTok player runs at a time across every card. */
let activeId: string | null = null;
const listeners = new Set<() => void>();

export function setActiveGsmVideo(id: string | null) {
  if (activeId === id) return;
  activeId = id;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useActiveGsmVideo(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => activeId,
    () => null,
  );
}
