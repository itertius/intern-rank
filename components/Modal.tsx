"use client";
import { useEffect, useRef, type ReactNode } from "react";

type Variant = "drawer" | "sheet" | "wide";

const POS: Record<Variant, string> = {
  drawer: "inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-xl",
  sheet: "inset-x-0 bottom-0 m-0 max-h-[88dvh] w-full max-w-none md:inset-auto md:m-auto md:max-w-md md:rounded-2xl",
  wide: "inset-x-0 bottom-0 m-0 max-h-[92dvh] w-full max-w-none md:inset-auto md:m-auto md:max-w-5xl md:rounded-2xl",
};

/** Native modal dialog: focus moves in, Tab is trapped, focus returns to the opener on close, Esc closes. */
export function Modal({ open, onClose, label, variant, children }: { open: boolean; onClose: () => void; label: string; variant: Variant; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.body.style.overflow = "hidden";
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  useEffect(() => () => { document.body.style.overflow = ""; }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={() => { document.body.style.overflow = ""; onClose(); }}
      onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}
      className={`fixed overflow-hidden open:flex open:flex-col bg-card text-ink p-0 border border-line shadow-2xl shadow-black/50 backdrop:bg-[var(--o-scrim)] ${POS[variant]}`}
    >
      {open && <div className="rise flex min-h-0 flex-1 flex-col">{children}</div>}
    </dialog>
  );
}
