/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible
 * @see https://react.dev/reference/react/useLayoutEffect
 */
"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Key } from "@/components/Key";

/** Time after which the tooltip appears under the pointer, in milliseconds. */
const DELAY = 400;

/** Part of the root font size between the tooltip and the button or the edge of the window. */
const GAP = 0.25;

/** Selector of the elements that have a tooltip. The attribute holds the key of the action. */
const CONTROLS = "[data-hint]";

/** Name of a button and the place of the button. */
interface Hint {
  label: string;
  keys: string;
  box: DOMRect;
  isInSidebar: boolean;
}

/** Returns the tooltip of a button, or null if the button shows its name. */
function hintOf(control: HTMLElement): Hint | null {
  const caption = control.querySelector<HTMLElement>("[data-caption]");
  if (caption && caption.offsetWidth > 1) {
    return null;
  }
  return {
    label: control.getAttribute("aria-label") ?? caption?.textContent ?? "",
    keys: control.dataset.hint ?? "",
    box: control.getBoundingClientRect(),
    isInSidebar: control.closest("aside") !== null,
  };
}

/**
 * Tooltip with the name and the key of a button that shows only an icon.
 *
 * - appears after a delay under the mouse and at once when the keyboard moves the focus
 * - disappears when the pointer or the focus leaves, after a press, a scroll and Escape
 * - takes the place under the button, or to the right of a button of the sidebar
 * - stays inside the window
 */
export function Tooltip() {
  const popover = useRef<HTMLDivElement>(null);
  const [hint, setHint] = useState<Hint | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let hovered: HTMLElement | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const hide = () => {
      clearTimeout(timer);
      setHint(null);
    };
    const find = (event: Event) =>
      (event.target as Element).closest<HTMLElement>(CONTROLS);

    document.addEventListener(
      "pointerover",
      (event) => {
        const control = find(event);
        if (control === hovered) {
          return;
        }
        hovered = control;
        hide();
        if (control && event.pointerType === "mouse") {
          timer = setTimeout(() => {
            if (control.isConnected) {
              setHint(hintOf(control));
            }
          }, DELAY);
        }
      },
      { signal },
    );
    document.documentElement.addEventListener(
      "pointerleave",
      () => {
        hovered = null;
        hide();
      },
      { signal },
    );
    document.addEventListener(
      "focusin",
      (event) => {
        const control = find(event);
        if (control?.matches(":focus-visible")) {
          hide();
          setHint(hintOf(control));
        }
      },
      { signal },
    );
    for (const type of ["focusout", "pointerdown", "click", "scroll"]) {
      document.addEventListener(type, hide, { capture: true, signal });
    }
    document.addEventListener(
      "keydown",
      ({ key }) => {
        if (key === "Escape") {
          hide();
        }
      },
      { capture: true, signal },
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  useLayoutEffect(() => {
    const element = popover.current;
    if (!element || !hint) {
      element?.hidePopover();
      return;
    }
    element.showPopover();
    const { box, isInSidebar } = hint;
    const { offsetWidth: width, offsetHeight: height } = element;
    const { fontSize } = getComputedStyle(document.documentElement);
    const gap = GAP * Number.parseFloat(fontSize);
    const left = isInSidebar
      ? box.right + gap
      : box.left + (box.width - width) / 2;
    const top = isInSidebar
      ? box.top + (box.height - height) / 2
      : box.bottom + gap;
    const lastLeft = window.innerWidth - width - gap;
    const lastTop = window.innerHeight - height - gap;
    element.style.left = `${Math.max(gap, Math.min(left, lastLeft))}px`;
    element.style.top = `${Math.max(gap, Math.min(top, lastTop))}px`;
  }, [hint]);

  return (
    <div
      ref={popover}
      popover="manual"
      aria-hidden
      className="pointer-events-none fixed inset-auto m-0 items-center gap-2 rounded-control border border-line bg-surface px-2 py-1 text-xs whitespace-nowrap text-foreground open:flex"
    >
      {hint?.label}
      {hint?.keys && <Key>{hint.keys}</Key>}
    </div>
  );
}
