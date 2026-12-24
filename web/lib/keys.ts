/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 */

/** Selector of the elements in which a key types text. */
export const FIELDS = "input, textarea, select";

/** Attribute with the names of the keys that press or focus an element, separated by spaces. */
export const KEY_ATTRIBUTE = "data-key";

/**
 * Returns the name of the pressed keys, for example "⌘⇧KeyN".
 *
 * - puts the modifiers before the code of the key
 * - counts Control without Option as Command
 * - gives the question mark one name in every keyboard layout
 */
export function chordOf(event: KeyboardEvent): string {
  if (event.key === "?") {
    return "⇧Slash";
  }
  const isCommand = event.metaKey || (event.ctrlKey && !event.altKey);
  return [
    isCommand ? "⌘" : "",
    event.ctrlKey && event.altKey ? "⌃" : "",
    event.altKey ? "⌥" : "",
    event.shiftKey ? "⇧" : "",
    event.code,
  ].join("");
}

/** Tells whether a window or a menu is open over the page. */
export function hasOverlay(): boolean {
  return Boolean(
    document.querySelector("dialog[open], :popover-open:not([popover=manual])"),
  );
}

/** Tells whether the keys pressed in a field type text. */
export function isTyping(event: KeyboardEvent): boolean {
  return (
    !event.metaKey &&
    !event.ctrlKey &&
    Boolean((event.target as Element).closest(FIELDS))
  );
}
