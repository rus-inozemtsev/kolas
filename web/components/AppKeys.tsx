/**
 * @see https://react.dev/reference/react/useEffect
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/checkVisibility
 */
import { useEffect } from "react";
import {
  chordOf,
  FIELDS,
  hasOverlay,
  isTyping,
  KEY_ATTRIBUTE,
} from "@/lib/keys";
import { focusField } from "@/lib/sidebar";

/**
 * Runs the element that belongs to the pressed keys.
 *
 * - skips the keys that type text and the keys under an open window
 * - finds the element by its attribute and prefers a visible one
 * - focuses a field, which makes the narrow sidebar wide, and presses any other element
 */
function handleKeys(event: KeyboardEvent): void {
  if (
    event.defaultPrevented ||
    event.repeat ||
    isTyping(event) ||
    hasOverlay()
  ) {
    return;
  }
  const selector = `[${KEY_ATTRIBUTE}~="${CSS.escape(chordOf(event))}"]`;
  const elements = [...document.querySelectorAll<HTMLElement>(selector)];
  const element =
    elements.find((item) => item.checkVisibility()) ?? elements[0];
  if (!element) {
    return;
  }
  event.preventDefault();
  if (element.matches(FIELDS)) {
    focusField(element);
  } else {
    element.click();
  }
}

/** Closes the menu whose link the user pressed. */
function closeMenu(event: MouseEvent): void {
  (event.target as Element)
    .closest("[popover] a")
    ?.closest<HTMLElement>("[popover]")
    ?.hidePopover();
}

/** Handles the keys of the elements that name them in their markup, and closes the menus after a choice. */
export function AppKeys() {
  useEffect(() => {
    document.addEventListener("keydown", handleKeys);
    document.addEventListener("click", closeMenu);
    return () => {
      document.removeEventListener("keydown", handleKeys);
      document.removeEventListener("click", closeMenu);
    };
  }, []);
  return null;
}
