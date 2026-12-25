/**
 * @see https://react.dev/reference/react/useEffectEvent
 */
import { useEffect, useEffectEvent, useState } from "react";
import { useApp } from "@/components/AppContext";
import { UndoNotice } from "@/components/UndoNotice";
import {
  adjacentCard,
  ARROWS,
  cardTitle,
  findCard,
  isPanelOverBoard,
  moveFocus,
  moveToEdge,
  openComposer,
  openRequestedComposer,
  statusNear,
} from "@/lib/board-dom";
import { chordOf, FIELDS, hasOverlay } from "@/lib/keys";
import { updateTask } from "@/lib/task-actions";
import type { Status } from "@/lib/types";
import { useBoardDrag } from "@/lib/use-board-drag";
import { useRemoval } from "@/lib/use-removal";
import { REJECTION_EVENT } from "@/lib/workspace";

/**
 * Moves, deletes and opens the tasks of the board.
 *
 * - handles the dragging and the keys of the selected card
 * - returns the focus to the changed card when it appears in its new place
 * - opens the form of a new task that the address requests
 * - tells about the changes that the service did not accept
 */
export function BoardEvents({ teamId }: { teamId: string }) {
  const { texts } = useApp();
  const [notice, setNotice] = useState("");
  const [focused, setFocused] = useState<{ id: string }>();
  const removal = useRemoval(teamId, "task");

  const move = (taskId: string, status: Status) => {
    const card = findCard(taskId);
    if (card?.closest("[data-column]")?.matches(`[data-column="${status}"]`)) {
      return;
    }
    updateTask(teamId, taskId, { status });
    setNotice("");
    setFocused({ id: taskId });
  };

  const remove = (taskId: string) => {
    setNotice("");
    adjacentCard(taskId)?.focus();
    removal.remove(taskId, cardTitle(taskId) || document.title);
  };

  const undo = () => {
    if (removal.pending) {
      setFocused({ id: removal.pending.id });
      removal.undo();
    }
  };

  const closePanel = () => {
    const link = document.querySelector<HTMLElement>("[data-close]");
    const taskId = link?.dataset.close;
    link?.click();
    if (taskId) {
      setFocused({ id: taskId });
    }
  };

  const handleKeys = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || hasOverlay()) {
      return;
    }
    const target = event.target as Element;
    const taskId = target.getAttribute("data-task");
    const isField = Boolean(target.closest(FIELDS));
    const openId =
      document.querySelector<HTMLElement>("[data-close]")?.dataset.close;
    const chord = chordOf(event);
    const arrow = ARROWS[chord.replace("⇧", "")];

    const actions: Record<string, (() => void) | undefined> = {
      Escape: openId ? closePanel : undefined,
      "⌃⌥Backspace": openId
        ? () => {
            closePanel();
            remove(openId);
          }
        : undefined,
    };
    if (!isField) {
      actions["⌘KeyZ"] = removal.pending ? undo : undefined;
      actions.Home = () => moveToEdge(false);
      actions.End = () => moveToEdge(true);
      if (arrow && !event.shiftKey) {
        actions[chord] = () => moveFocus(arrow);
      }
    }
    if (taskId) {
      const open = () => findCard(taskId)?.click();
      actions.KeyE = open;
      actions["⌘KeyE"] = open;
      for (const key of ["Backspace", "Delete", "⌘Backspace"]) {
        actions[key] = () => remove(taskId);
      }
      const status = arrow?.column && statusNear(target, arrow.column);
      if (event.shiftKey && status) {
        actions[chord] = () => move(taskId, status);
      }
    }
    const action = actions[chord];
    if (action) {
      event.preventDefault();
      action();
    }
  });

  const handleClick = useEffectEvent((event: MouseEvent) => {
    const target = event.target as Element;
    const removed = target.closest<HTMLElement>("[data-remove]");
    if (target.closest("[data-compose]")) {
      if (isPanelOverBoard()) {
        closePanel();
      }
      openComposer();
    } else if (removed?.dataset.remove) {
      closePanel();
      remove(removed.dataset.remove);
    }
  });

  useBoardDrag((taskId, status) => move(taskId, status));

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("keydown", (event) => handleKeys(event), {
      signal,
    });
    document.addEventListener("click", (event) => handleClick(event), {
      signal,
    });
    window.addEventListener(
      REJECTION_EVENT,
      () => setNotice(texts.changesRejected),
      { signal },
    );
    return () => controller.abort();
  }, [texts]);

  useEffect(openRequestedComposer, []);

  useEffect(() => {
    if (focused && document.activeElement === document.body) {
      findCard(focused.id)?.focus();
    }
  }, [focused]);

  return (
    <>
      {notice && (
        <p role="alert" className="border-t border-line px-4 py-2 text-danger">
          {notice}
        </p>
      )}
      {removal.pending && (
        <UndoNotice
          name={removal.pending.name}
          removedText={texts.removed}
          undoText={texts.undo}
          onUndo={undo}
        />
      )}
    </>
  );
}
