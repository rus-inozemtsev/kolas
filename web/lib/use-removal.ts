/**
 * @see https://react.dev/reference/react/useEffect
 */
import { useEffect, useState } from "react";
import type { KINDS } from "@/lib/local-data";
import { useWorkspace } from "@/lib/use-workspace";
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
 * - forgets the item when the change is sent or may be sent
 */
export function useRemoval(teamId: string, kind: keyof typeof KINDS) {
  const [last, setPending] = useState<Removal | null>(null);
  const { queue } = useWorkspace();
  const isHeld = queue.some(
    ({ id, isSent }) => id === last?.changeId && !isSent,
  );
  const pending = isHeld ? last : null;

  useEffect(() => {
    if (last) {
      const timer = setTimeout(() => setPending(null), UNDO_TIME);
      return () => clearTimeout(timer);
    }
  }, [last]);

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
