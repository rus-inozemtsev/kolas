/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/checkVisibility
 */
import { navigate } from "@/lib/address";
import { NEW_TASK_PARAM } from "@/lib/paths";
import type { Status } from "@/lib/types";

/** Direction of each arrow key: the change of the column and of the position in it. */
export const ARROWS: Record<string, { column: number; row: number }> = {
  ArrowLeft: { column: -1, row: 0 },
  ArrowRight: { column: 1, row: 0 },
  ArrowUp: { column: 0, row: -1 },
  ArrowDown: { column: 0, row: 1 },
};

/** Returns the card of a task. */
export function findCard(taskId: string): HTMLElement | null {
  return document.querySelector(`[data-task="${CSS.escape(taskId)}"]`);
}

/** Returns the title of a task on its card. */
export function cardTitle(taskId: string): string {
  return (
    findCard(taskId)?.querySelector("[data-title]")?.textContent?.trim() ?? ""
  );
}

/** Returns the visible cards of an element. */
function visibleCards(root: Element): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>("[data-task]")].filter((card) =>
    card.checkVisibility(),
  );
}

/** Returns the status of the column at the given distance from an element. */
export function statusNear(
  element: Element,
  distance: number,
): Status | undefined {
  const columns = [...document.querySelectorAll<HTMLElement>("[data-column]")];
  const index = columns.findIndex((column) => column.contains(element));
  return index === -1
    ? undefined
    : (columns[index + distance]?.dataset.column as Status | undefined);
}

/**
 * Moves the focus between the cards.
 *
 * - finds the columns with visible cards
 * - focuses the first card if no card has the focus
 * - otherwise focuses the next card of the column, or the card at the same position in the next column
 */
export function moveFocus({
  column,
  row,
}: {
  column: number;
  row: number;
}): void {
  const columns = [...document.querySelectorAll("[data-column]")]
    .map(visibleCards)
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
  target?.[column === 0 ? y + row : Math.min(y, target.length - 1)]?.focus();
}

/** Moves the focus to the first or to the last card of the column. */
export function moveToEdge(isEnd: boolean): void {
  const column = document.activeElement?.closest("[data-column]");
  if (column) {
    visibleCards(column)
      .at(isEnd ? -1 : 0)
      ?.focus();
  }
}

/** Returns the card that gets the focus after a card disappears. */
export function adjacentCard(taskId: string): HTMLElement | undefined {
  const card = findCard(taskId);
  const column = card?.closest("[data-column]");
  if (!card || !column) {
    return undefined;
  }
  const cards = visibleCards(column);
  const index = cards.indexOf(card);
  return cards[index + 1] ?? cards[index - 1];
}

/** Opens the form of a new task if the address requests it, and removes the request from the address. */
export function openRequestedComposer(): void {
  const url = new URL(window.location.href);
  if (url.searchParams.has(NEW_TASK_PARAM)) {
    url.searchParams.delete(NEW_TASK_PARAM);
    navigate(url.pathname + url.search, true);
    openComposer();
  }
}

/** Opens the form of a new task in the first visible column. */
export function openComposer(): void {
  const composer = [
    ...document.querySelectorAll<HTMLDetailsElement>("[data-composer]"),
  ].find((item) => item.checkVisibility());
  if (composer?.open) {
    composer.querySelector("textarea")?.focus();
  } else if (composer) {
    composer.open = true;
  }
}

/** Tells whether the open task covers the whole board. */
export function isPanelOverBoard(): boolean {
  const panel = document.querySelector<HTMLElement>("[data-task-panel]");
  return panel !== null && getComputedStyle(panel).position !== "static";
}
