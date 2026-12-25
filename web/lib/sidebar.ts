/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/checkVisibility
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { useSyncExternalStore } from "react";
import { SIDEBAR_COMPACT, SIDEBAR_KEY } from "@/lib/visitor";

/** Identifier of the button that switches the form of the sidebar. */
export const SIDEBAR_BUTTON_ID = "sidebar-button";

/** Tells whether the sidebar shows only its buttons. */
function isSidebarCompact(): boolean {
  return document.documentElement.dataset.sidebar === SIDEBAR_COMPACT;
}

/** Applies a form of the sidebar and stores it if the page has access to the storage. */
function setSidebarCompact(isCompact: boolean): void {
  const { dataset } = document.documentElement;
  if (isCompact) {
    dataset.sidebar = SIDEBAR_COMPACT;
  } else {
    delete dataset.sidebar;
  }
  try {
    if (isCompact) {
      localStorage.setItem(SIDEBAR_KEY, SIDEBAR_COMPACT);
    } else {
      localStorage.removeItem(SIDEBAR_KEY);
    }
  } catch {
    // The form stays until the page closes.
  }
}

/** Calls a listener when the form of the sidebar changes. */
function subscribe(listener: () => void): () => void {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-sidebar"],
  });
  return () => observer.disconnect();
}

/** Returns true while the sidebar shows only its buttons. */
export function useSidebarCompact(): boolean {
  return useSyncExternalStore(subscribe, isSidebarCompact, () => false);
}

/**
 * Makes the sidebar narrow or wide.
 *
 * - does nothing if the page does not show the button of the sidebar
 * - switches the form and stores it
 * - moves the focus to the button if the focused element is hidden
 */
export function toggleSidebar(): void {
  const button = document.getElementById(SIDEBAR_BUTTON_ID);
  if (!button?.checkVisibility()) {
    return;
  }
  const focused = document.activeElement;
  setSidebarCompact(!isSidebarCompact());
  if (!focused?.checkVisibility()) {
    button.focus();
  }
}

/** Moves the focus to a field. Makes the sidebar wide if its narrow form hides the field. */
export function focusField(field: HTMLElement): void {
  const button = document.getElementById(SIDEBAR_BUTTON_ID);
  if (!field.checkVisibility() && button?.checkVisibility()) {
    setSidebarCompact(false);
  }
  field.focus();
}
