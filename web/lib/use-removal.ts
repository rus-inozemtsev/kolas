/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event
 * @see https://developer.mozilla.org/en-US/docs/Web/API/RequestInit#keepalive
 */
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { send } from "@/lib/api";

/** Time during which a removed item can be returned, in milliseconds. */
const UNDO_TIME = 10_000;

/** Item that the user removed. */
interface Removal {
  id: string;
  name: string;
  /** Address of the item in the API. */
  path: string;
}

/**
 * Removes items with a possibility to return the last one.
 *
 * - hides a removed item at once
 * - deletes it in the API after the pause, after the next removal or when the page closes
 * - shows the item again if the user returns it or the API answers with an error
 */
export function useRemoval(onDone: (error?: unknown) => void) {
  const waiting = useRef<Removal | null>(null);
  const [pending, setPending] = useState<Removal | null>(null);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());

  const show = (id: string) =>
    setHidden((ids) => new Set([...ids].filter((item) => item !== id)));

  const commit = async () => {
    const removal = waiting.current;
    if (!removal) {
      return;
    }
    waiting.current = null;
    setPending(null);
    try {
      await send("DELETE", removal.path, undefined, { keepalive: true });
      onDone();
    } catch (error) {
      show(removal.id);
      onDone(error);
    }
  };

  const commitEvent = useEffectEvent(() => void commit());

  useEffect(() => {
    if (pending) {
      const timer = setTimeout(() => commitEvent(), UNDO_TIME);
      return () => clearTimeout(timer);
    }
  }, [pending]);

  useEffect(() => {
    const listener = () => commitEvent();
    window.addEventListener("pagehide", listener);
    return () => {
      window.removeEventListener("pagehide", listener);
      listener();
    };
  }, []);

  return {
    pending,
    hidden,
    remove: (removal: Removal) => {
      void commit();
      waiting.current = removal;
      setHidden((ids) => new Set([...ids, removal.id]));
      setPending(removal);
    },
    undo: () => {
      if (waiting.current) {
        show(waiting.current.id);
        waiting.current = null;
        setPending(null);
      }
    },
  };
}
