"use client";

import { useRef } from "react";
import { cx, focusRing, hitArea } from "./cx";

const TRACKS = {
  /** On the design system sheet and on white panels. */
  line: "bg-line",
  /** Inside a white card (offer editor). */
  canvas: "bg-canvas",
} as const;

type SegmentedProps<T extends string> = {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  track?: keyof typeof TRACKS;
  className?: string;
};

/** Two to four mutually exclusive views, as tabs. Arrow keys move between them. */
export function Segmented<T extends string>({ options, value, onChange, label, track = "line", className }: SegmentedProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: React.KeyboardEvent, index: number) {
    const rtl = document.documentElement.dir === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    if (event.key !== forward && event.key !== back) return;
    event.preventDefault();
    const next = (index + (event.key === forward ? 1 : -1) + options.length) % options.length;
    onChange(options[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cx("grid gap-1 rounded-control p-1", TRACKS[track], className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option, i) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cx(
              "relative h-chip rounded-segment text-small font-semibold transition-colors duration-control",
              selected ? "bg-surface text-ink" : "text-muted",
              hitArea,
              focusRing,
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
