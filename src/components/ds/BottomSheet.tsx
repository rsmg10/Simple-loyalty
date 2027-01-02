"use client";

import { useEffect, useId, useRef } from "react";
import { cx } from "./cx";

function Handle() {
  return <span aria-hidden="true" className="block h-handle-h w-handle-w self-center rounded-bar bg-line" />;
}

const PANEL = "flex flex-col gap-3 rounded-t-sheet bg-surface pb-6.5 pt-3";

/**
 * A panel docked to the bottom of the screen (the card's code panel). It is
 * part of the page, not a dialog.
 */
export function DockedSheet({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={cx(PANEL, "mt-auto px-5.5 shadow-sheet", className)}>
      <Handle />
      {children}
    </section>
  );
}

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  /** Line under the title. */
  description?: React.ReactNode;
  /** `lg` for sheets that are a screen's main content (save to phone). */
  titleSize?: "md" | "lg";
  children: React.ReactNode;
  /** Accessible name of the close control on the backdrop. */
  closeLabel: string;
  className?: string;
};

/**
 * A modal sheet over a dimmed screen (add staff, save to phone). Escape or a
 * tap on the backdrop closes it; focus moves in and returns on close. Slides
 * up unless the phone asks for reduced motion.
 */
export function BottomSheet({ open, onClose, title, description, titleSize = "md", children, closeLabel, className }: BottomSheetProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <button type="button" aria-label={closeLabel} onClick={onClose} className="absolute inset-0 bg-ink/45" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cx(PANEL, "relative mx-auto w-full max-w-phone px-4.5 outline-none motion-safe:animate-sheet-in", className)}
      >
        <Handle />
        <div className="flex flex-col gap-1">
          <h2 id={titleId} className={cx("font-display font-bold text-ink", titleSize === "lg" ? "text-reward-title" : "text-sheet-title")}>
            {title}
          </h2>
          {description && <p className="text-ui text-muted">{description}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
