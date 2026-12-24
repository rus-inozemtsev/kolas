/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://nextjs.org/docs/app/api-reference/functions/use-router
 */
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState } from "react";
import { UndoNotice } from "@/components/UndoNotice";
import { updateTask } from "@/lib/actions";
import {
  adjacentCard,
  ARROWS,
  cardTitle,
  findCard,
  moveFocus,
  moveToEdge,
  openComposer,
  openRequestedComposer,
  statusNear,
} from "@/lib/board-dom";
import { chordOf, FIELDS, hasOverlay } from "@/lib/keys";
import type { Status } from "@/lib/types";
import { useBoardDrag } from "@/lib/use-board-drag";
import { useRemoval } from "@/lib/use-removal";

/** Properties of the events of the board. */
interface BoardEventsProps {
  teamId: string;
  texts: { failed: string; removed: string; undo: string };
}

/**
 * Moves, deletes and opens the tasks of the board that the server rendered.
 *
 * - handles the dragging and the keys of the selected card
 * - hides a deleted card until the server deletes the task
 * - returns the focus to the changed card when the server renders the board again
 * - opens the form of a new task that the address requests
 * - loads the board again when the user returns to the window
 */
export function BoardEvents({ teamId, texts }: BoardEventsProps) {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [focused, setFocused] = useState<{ id: string }>();
  const removal = useRemoval((error) => {
    setNotice(error ? texts.failed : "");
    router.refresh();
  });

  const move = async (taskId: string, status: Status) => {
    const card = findCard(taskId);
    if (card?.closest("[data-column]")?.matches(`[data-column="${status}"]`)) {
      return;
    }
    card?.setAttribute("data-moving", "");
    const error = await updateTask(teamId, taskId, { status });
    card?.removeAttribute("data-moving");
    setNotice(error ?? "");
    setFocused({ id: taskId });
  };

  const remove = (taskId: string) => {
    setNotice("");
    adjacentCard(taskId)?.focus();
    removal.remove({
      id: taskId,
      name: cardTitle(taskId) || document.title,
      path: `/api/teams/${teamId}/tasks/${taskId}`,
    });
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
        actions[chord] = () => void move(taskId, status);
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
      openComposer();
    } else if (removed?.dataset.remove) {
      closePanel();
      remove(removed.dataset.remove);
    }
  });

  const refresh = useEffectEvent(() => {
    if (document.visibilityState === "visible") {
      router.refresh();
    }
  });

  useBoardDrag((taskId, status) => void move(taskId, status));

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("keydown", (event) => handleKeys(event), {
      signal,
    });
    document.addEventListener("click", (event) => handleClick(event), {
      signal,
    });
    document.addEventListener("visibilitychange", () => refresh(), { signal });
    return () => controller.abort();
  }, []);

  useEffect(openRequestedComposer, []);

  useEffect(() => {
    if (focused && document.activeElement === document.body) {
      findCard(focused.id)?.focus();
    }
  }, [focused, texts]);

  return (
    <>
      <style>
        {[...removal.hidden]
          .map((id) => `[data-card="${id}"]{display:none}`)
          .join("")}
      </style>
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
