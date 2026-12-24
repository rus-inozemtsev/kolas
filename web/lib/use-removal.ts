/**
 * @see https://react.dev/reference/react/useEffect
 */
import { useEffect, useState } from "react";
import type { KINDS } from "@/lib/local-data";
import { workspace } from "@/lib/workspace";

/** Time during which a removed item can be returned, in milliseconds. */
const UNDO_TIME = 10_000;

/** Item that the user removed. */
interface Removal {
  id: string;
  name: string;
  /** Identifier of the change in the queue. */
  changeId: string;
}

/**
 * Removes items of a team with a possibility to return the last one.
 *
 * - removes the item on the device at once
 * - holds the change in the queue, so that the user can cancel it
 * - forgets the item when the change may be sent
 */
export function useRemoval(teamId: string, kind: keyof typeof KINDS) {
  const [pending, setPending] = useState<Removal | null>(null);

  useEffect(() => {
    if (pending) {
      const timer = setTimeout(() => setPending(null), UNDO_TIME);
      return () => clearTimeout(timer);
    }
  }, [pending]);

  return {
    pending,
    remove: (id: string, name: string) => {
      const changeId = workspace().remove(teamId, kind, id, UNDO_TIME);
      setPending({ id, name, changeId });
    },
    undo: () => {
      if (pending) {
        workspace().cancel(pending.changeId);
        setPending(null);
      }
    },
  };
}
