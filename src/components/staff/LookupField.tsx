"use client";

import { cx } from "@/components/ds";

/**
 * The number typed on the keypad (or a device keyboard), with the search
 * button inside on the phone layout.
 */
export function LookupField({
  id,
  value,
  onChange,
  onSubmit,
  searchLabel,
  size = "md",
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  searchLabel: string;
  size?: "md" | "lg";
}) {
  const lg = size === "lg";
  return (
    <form
      dir="ltr"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className={cx(
        "flex items-center gap-2 bg-surface text-ink",
        lg ? "h-lookup-lg rounded-lg border-2 border-brand px-4.5" : "h-lookup rounded-field pe-2 ps-4",
      )}
    >
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        inputMode="numeric"
        autoComplete="off"
        className={cx(
          "min-w-0 flex-grow border-0 bg-transparent font-mono font-semibold tracking-keypad text-ink outline-none",
          lg ? "text-stepper-glyph-lg" : "text-code-lg",
        )}
      />
      <button
        type="submit"
        disabled={!value.trim()}
        className={cx("flex h-touch flex-none items-center rounded-control bg-brand px-3.5 text-ui font-semibold text-on-brand disabled:opacity-60", lg && "h-12")}
      >
        {searchLabel}
      </button>
    </form>
  );
}
