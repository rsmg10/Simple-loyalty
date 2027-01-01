/** Joins class names, skipping falsy ones. */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Grows the tappable area of a control that is drawn smaller than 44px
 * (chips, segmented tabs, toggles) to at least the `touch` size, without
 * changing how it looks. The element needs `relative`.
 */
export const hitArea =
  "before:absolute before:left-1/2 before:top-1/2 before:h-full before:w-full before:min-h-touch before:min-w-touch before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']";

/** Visible keyboard focus ring shared by every control. */
export const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";
