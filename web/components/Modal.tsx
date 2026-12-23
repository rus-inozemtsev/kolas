/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 */
"use client";

import { type ReactNode, useEffect, useRef } from "react";

/** Properties of the modal window. */
interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Modal window that is open while it is rendered. After it the focus returns to the previous element. */
export function Modal({ title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog?.showModal();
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
      aria-label={title}
      className="m-auto w-full max-w-xl rounded-2xl bg-background p-6 text-foreground backdrop:bg-foreground/30"
    >
      {children}
    </dialog>
  );
}
