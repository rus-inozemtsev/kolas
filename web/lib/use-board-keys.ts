/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 * @see https://react.dev/reference/react/useEffectEvent
 */
import { useEffect, useEffectEvent } from "react";

/** Selector of the elements that handle the keys themselves. */
const FIELDS = "input, textarea, select, dialog, details";

/** Direction of each arrow key: the change of the column and of the position in it. */
const ARROWS: Record<string, { column: number; row: number }> = {
  ArrowLeft: { column: -1, row: 0 },
  ArrowRight: { column: 1, row: 0 },
  ArrowUp: { column: 0, row: -1 },
  ArrowDown: { column: 0, row: 1 },
};

/** Actions of the keys of the board. */
interface BoardKeys {
  onNew: () => void;
  onSearch: () => void;
  onTeam: () => void;
  onToggleMine: () => void;
  onHelp: () => void;
  onOpen: (taskId: string) => void;
  onRemove: (taskId: string) => void;
  /** Returns the last removed task. */
  onUndo: () => void;
  /** Moves a task by the given number of columns. */
  onMove: (taskId: string, step: number) => void;
}

/** Moves the focus to the card of a task. */
export function focusTask(taskId: string): void {
  document
    .querySelector<HTMLElement>(`[data-task="${CSS.escape(taskId)}"]`)
    ?.focus();
}

/**
 * Moves the focus between the cards.
 *
 * - finds the columns with cards
 * - focuses the first card if no card has the focus
 * - otherwise focuses the next card of the column, or the card at the same position in the next column
 */
function moveFocus({ column, row }: { column: number; row: number }): void {
  const columns = [...document.querySelectorAll("[data-column]")]
    .map((element) => [...element.querySelectorAll<HTMLElement>("[data-task]")])
    .filter((cards) => cards.length > 0);
  const x = columns.findIndex((cards) =>
    cards.some((card) => card === document.activeElement),
  );
  if (x === -1) {
    columns[0]?.[0].focus();
    return;
  }
  const y = columns[x].findIndex((card) => card === document.activeElement);
  const target = columns[x + column];
  target?.[
    Math.min(y + row, column === 0 ? Infinity : target.length - 1)
  ]?.focus();
}

/** Moves the focus to the first or to the last card of the column. */
function moveToEdge(isEnd: boolean): void {
  const column = document.activeElement?.closest("[data-column]");
  const cards = column?.querySelectorAll<HTMLElement>("[data-task]") ?? [];
  cards[isEnd ? cards.length - 1 : 0]?.focus();
}

/**
 * Handles the keys of the board.
 *
 * - skips the keys pressed in windows, and the keys without a modifier in fields
 * - runs the action of the key on the focused task or on the board
 * - recognizes letters by the position of the key, so that they work in every layout
 */
export function useBoardKeys(keys: BoardKeys): void {
  const handle = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || document.querySelector("dialog[open]")) {
      return;
    }
    const target = event.target as Element;
    const taskId = target.getAttribute("data-task");
    const isField = Boolean(target.closest(FIELDS));
    const isCommand = event.metaKey || event.ctrlKey;
    const isPlain = !isCommand && !event.altKey;
    const run = (action: () => void) => {
      event.preventDefault();
      action();
    };

    if (event.ctrlKey && event.altKey && event.code === "KeyN") {
      run(keys.onNew);
      return;
    }
    if (isCommand && !event.altKey && !event.shiftKey) {
      if (event.code === "KeyK") {
        run(keys.onSearch);
      } else if (event.code === "Slash") {
        run(keys.onHelp);
      } else if (event.code === "KeyZ" && !isField) {
        run(keys.onUndo);
      } else if (event.code === "KeyE" && taskId) {
        run(() => keys.onOpen(taskId));
      } else if (event.code === "Backspace" && taskId) {
        run(() => keys.onRemove(taskId));
      }
      return;
    }
    if (isField || !isPlain) {
      return;
    }

    const arrow = ARROWS[event.code];
    if (arrow) {
      run(() => {
        if (!event.shiftKey) {
          moveFocus(arrow);
        } else if (taskId && arrow.column !== 0) {
          keys.onMove(taskId, arrow.column);
        }
      });
      return;
    }
    const actions: Record<string, () => void> = {
      KeyN: keys.onNew,
      KeyT: keys.onTeam,
      KeyM: keys.onToggleMine,
      Slash: keys.onSearch,
      Home: () => moveToEdge(false),
      End: () => moveToEdge(true),
      ...(taskId && {
        KeyE: () => keys.onOpen(taskId),
        Backspace: () => keys.onRemove(taskId),
        Delete: () => keys.onRemove(taskId),
      }),
    };
    const isHelp =
      event.key === "?" || (event.shiftKey && event.code === "Slash");
    const action = isHelp ? keys.onHelp : actions[event.code];
    if (action) {
      run(action);
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handle(event);
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, []);
}
