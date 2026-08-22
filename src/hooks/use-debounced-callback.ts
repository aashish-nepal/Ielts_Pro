import { useCallback, useEffect, useRef } from "react";

/**
 * Debounces per distinct `key` rather than globally, so scheduling a save
 * for one key (e.g. question B) doesn't cancel a still-pending save for a
 * different key (question A) — the two are independent timers.
 */
export function useKeyedDebouncedCallback<Args extends unknown[]>(
  callback: (key: string, ...args: Args) => void,
  delayMs: number,
) {
  const timeoutsRef = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    const timeouts = timeoutsRef.current;
    return () => {
      timeouts.forEach((t) => clearTimeout(t));
      timeouts.clear();
    };
  }, []);

  return useCallback(
    (key: string, ...args: Args) => {
      const existing = timeoutsRef.current.get(key);
      if (existing) clearTimeout(existing);
      timeoutsRef.current.set(
        key,
        setTimeout(() => {
          timeoutsRef.current.delete(key);
          callbackRef.current(key, ...args);
        }, delayMs),
      );
    },
    [delayMs],
  );
}
