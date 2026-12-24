/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 * @see https://lucide.dev/guide/packages/lucide-react
 */
"use client";

import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { UI_ICON } from "@/lib/ui";

/** Position and size of each kind of window. */
const VARIANTS = {
  center:
    "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-dialog rounded-panel",
  wide: "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-dialog-wide rounded-panel",
  right:
    "mr-0 ml-auto h-dvh max-h-none w-full max-w-dialog-wide sm:rounded-l-panel",
  left: "mr-auto ml-0 h-dvh max-h-none w-sidebar max-w-[85vw]",
};

/** Properties of the modal window. */
interface ModalProps {
  title: string;
  variant?: keyof typeof VARIANTS;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Modal window that is open while it is rendered.
 *
 * - moves the focus to the element with the `data-focus` attribute, or to the first control
 * - returns the focus to the previous element after the window closes
 */
export function Modal({
  title,
  variant = "center",
  onClose,
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog?.showModal();
    dialog?.querySelector<HTMLElement>("[data-focus]")?.focus();
    return () => {
      dialog?.close();
      if (opener instanceof HTMLElement) {
        opener.focus();
      }
    };
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        if (event.target === event.currentTarget) {
          event.preventDefault();
          onClose();
        }
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      aria-label={title}
      className={`overflow-hidden bg-background text-foreground shadow-2xl outline-none backdrop:bg-foreground/35 open:flex ${VARIANTS[variant]}`}
    >
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </dialog>
  );
}

/** Properties of the header of a window. */
interface ModalHeaderProps {
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

/** Title of a window with the close button. */
export function ModalHeader({
  closeLabel,
  onClose,
  children,
}: ModalHeaderProps) {
  return (
    <div className="flex h-bar shrink-0 items-center gap-2 border-b border-line/70 pr-3 pl-4">
      <div className="mr-auto flex min-w-0 items-center gap-2 font-semibold">
        {children}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        title={closeLabel}
        className={UI_ICON}
      >
        <X aria-hidden className="size-4.5" />
      </button>
    </div>
  );
}
