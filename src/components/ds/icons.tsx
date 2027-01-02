import { cx } from "./cx";

/** Stroke icon paths from the canvas (24×24 grid). */
export const iconPaths = {
  today: "M4 11 12 4l8 7v9h-5v-5H9v5H4z",
  offers: "M3 12V4h8l10 10-8 8L3 12ZM7.5 7.5h.01",
  customers:
    "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.8.7 3 2.4 3.5 5.2",
  shop: "M4 9l1.5-5h13L20 9M4 9h16v11H4zM10 20v-5h4v5",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  /** Points to the start side in RTL ("forward" for a row link). */
  chevronForward: "m15 5-7 7 7 7",
  /** Points to the end side in RTL ("back"). */
  chevronBack: "m9 5 7 7-7 7",
  whatsapp: "M4.5 19.5 5.6 16A8 8 0 1 1 8.4 18.6Z",
  /** Reward cup on the stub. */
  cup: "M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3",
} as const;

export type IconName = keyof typeof iconPaths;

/**
 * A stroke icon. Direction icons are drawn for RTL and mirrored in LTR.
 */
export function Icon({ name, className, strokeWidth = 2 }: { name: IconName; className?: string; strokeWidth?: number }) {
  const directional = name === "chevronForward" || name === "chevronBack";
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cx("flex-none", directional && "ltr:-scale-x-100", className)}>
      <path fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" d={iconPaths[name]} />
    </svg>
  );
}
