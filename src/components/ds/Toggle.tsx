"use client";

import { cx, focusRing, hitArea } from "./cx";

type ToggleProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Accessible name when no visible label is linked. */
  label?: string;
  labelledBy?: string;
  disabled?: boolean;
  className?: string;
};

/** On/off switch. Sea blue when on, with the knob at the end. */
export function Toggle({ checked, onChange, label, labelledBy, disabled, className }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-labelledby={labelledBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative block h-toggle-h w-toggle-w flex-none rounded-pill transition-colors duration-control disabled:opacity-60",
        checked ? "bg-success" : "bg-line-strong",
        hitArea,
        focusRing,
        className,
      )}
    >
      <ToggleKnob checked={checked} />
    </button>
  );
}

/**
 * The track drawn inside a larger button (a whole settings row is the
 * switch). Give the row role="switch" and aria-checked.
 */
export function ToggleTrack({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "relative block h-toggle-h w-toggle-w flex-none rounded-pill transition-colors duration-control",
        checked ? "bg-success" : "bg-line-strong",
      )}
    >
      <ToggleKnob checked={checked} />
    </span>
  );
}

function ToggleKnob({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "absolute start-0.75 top-0.75 block size-knob rounded-full bg-surface shadow-knob motion-safe:transition-transform motion-safe:duration-control",
        checked && "ltr:translate-x-5 rtl:-translate-x-5",
      )}
    />
  );
}
