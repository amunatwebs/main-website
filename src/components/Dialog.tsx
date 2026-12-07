"use client";

import { useEffect, useRef } from "react";
import { lockScroll } from "@/lib/motion";

// Thin wrapper around the native <dialog>: focus trap, Esc-to-close and ::backdrop come free.
export function Dialog({
  open,
  onClose,
  labelledBy,
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d || !open) return;
    const trigger = document.activeElement as HTMLElement | null;
    d.showModal();
    lockScroll(true);
    return () => {
      if (d.open) d.close();
      lockScroll(false);
      trigger?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      // `close` fires asynchronously. In dev, React StrictMode runs the effect twice
      // (showModal → close → showModal), so a stale close event arrives while the dialog is
      // open again: only report it when the dialog really is closed.
      onClose={(e) => !e.currentTarget.open && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()} // click on backdrop
    >
      <div className="sheet">
        <button className="x" aria-label="Close" onClick={onClose}>
          ×
        </button>
        {children}
      </div>
    </dialog>
  );
}
