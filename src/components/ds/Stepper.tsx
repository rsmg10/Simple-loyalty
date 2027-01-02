"use client";

import { cx, focusRing } from "./cx";

type StepperProps = {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  /** Accessible names of the two buttons. */
  decreaseLabel: string;
  increaseLabel: string;
  /** `md` sits at the end of a form row; `lg` is the till's own panel; `tablet` the counter tablet's. */
  size?: "md" | "lg" | "tablet";
  /** Small line under the value (till: "stamps to add"). */
  note?: React.ReactNode;
  className?: string;
};

const SIZES = {
  md: {
    wrap: "flex items-center gap-3",
    button: "size-stepper rounded-control text-stepper-glyph",
    value: "min-w-stepper-value text-center font-display text-count-sm font-bold",
  },
  lg: {
    wrap: "flex items-center justify-between rounded-lg bg-surface p-2",
    button: "size-stepper-lg rounded-md text-stepper-glyph-lg",
    value: "font-display text-count font-bold",
  },
  tablet: {
    wrap: "flex items-center justify-between rounded-lg bg-surface p-2",
    button: "size-stepper-md rounded-md text-title-1",
    value: "font-display text-count-md font-bold",
  },
} as const;

/** Minus / value / plus. Buttons stop at the limits. */
export function Stepper({ value, onChange, min, max, decreaseLabel, increaseLabel, size = "md", note, className }: StepperProps) {
  const s = SIZES[size];
  const button = cx(
    "grid flex-none place-items-center bg-canvas leading-none text-ink transition-opacity duration-control disabled:opacity-40",
    s.button,
    focusRing,
  );
  return (
    <div className={cx(s.wrap, className)}>
      <button type="button" aria-label={decreaseLabel} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className={button}>
        −
      </button>
      <div className="flex flex-col items-center">
        <output aria-live="polite" className={s.value}>
          {value}
        </output>
        {note && <span className="text-note text-muted">{note}</span>}
      </div>
      <button type="button" aria-label={increaseLabel} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} className={button}>
        +
      </button>
    </div>
  );
}
