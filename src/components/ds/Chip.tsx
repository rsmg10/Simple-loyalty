import { cx, focusRing, hitArea } from "./cx";

type ChipProps = {
  selected: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
};

/** A selectable pill (reward ideas, filters). Pressed state is announced. */
export function Chip({ selected, onClick, children, className }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cx(
        "relative inline-grid h-chip place-items-center whitespace-nowrap rounded-pill px-3 text-small font-semibold transition-colors duration-control",
        selected ? "bg-ink text-on-night" : "border border-line bg-surface text-muted",
        hitArea,
        focusRing,
        className,
      )}
    >
      {children}
    </button>
  );
}

const TONES = {
  ready: "bg-success-soft text-success",
  offer: "bg-reward-soft text-reward-soft-ink",
  info: "bg-brand-soft text-brand",
  paused: "bg-canvas text-muted",
  onSurface: "bg-surface text-muted",
  /** On the card: the shop's reward colour. */
  reward: "bg-reward text-reward-ink",
  /** On dark screens. */
  onDark: "bg-on-brand/[.14] text-on-brand",
} as const;

export type BadgeTone = keyof typeof TONES;

/** A status word in a pill. States are never shown by colour alone. */
export function Badge({ tone, children, className }: { tone: BadgeTone; children: React.ReactNode; className?: string }) {
  return (
    <span className={cx("inline-block whitespace-nowrap rounded-pill px-2.5 py-1 text-note font-bold", TONES[tone], className)}>
      {children}
    </span>
  );
}
