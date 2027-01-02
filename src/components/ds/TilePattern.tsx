"use client";

import { useId } from "react";
import { cx } from "./cx";

/**
 * The faint eight-point star from medina tilework, drawn over the card and
 * other brand panels. Colour follows `currentColor` (text colour of the
 * parent), so it works on any shop colour.
 */
export function TilePattern({ ticks = false, faint = false, className }: { ticks?: boolean; faint?: boolean; className?: string }) {
  const id = `tile-${useId().replace(/:/g, "")}`;
  return (
    <svg aria-hidden="true" className={cx("pointer-events-none absolute inset-0 h-full w-full", faint ? "opacity-pattern-faint" : "opacity-pattern", className)}>
      <defs>
        <pattern id={id} width="44" height="44" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.2">
            <rect x="12" y="12" width="20" height="20" />
            <rect x="12" y="12" width="20" height="20" transform="rotate(45 22 22)" />
            {ticks && <path d="M0 22h5M39 22h5M22 0v5M22 39v5" />}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
