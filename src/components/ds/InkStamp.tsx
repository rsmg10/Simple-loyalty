import { cx } from "./cx";
import { stampRotation, stampStates, type StampState } from "./stamps";

type InkStampProps = {
  state: StampState;
  /** The shop's initial (see shopInitial). */
  initial: string;
  /** Slot index: picks the fixed angle and the number shown on empty slots. */
  index: number;
  /** Show the slot number on empty stamps (card home). */
  showNumber?: boolean;
  /** Small stamps (ten in a row) use a heavier ring so it stays visible. */
  dense?: boolean;
  /** Ink this stamp in after a delay (welcome stamps, one by one). */
  inkDelayMs?: number;
  /** Empty slots on a white panel use a grey outline instead of a light one. */
  onLight?: boolean;
};

/**
 * One stamp, inked in the shop's reward colour with a dashed inner ring and
 * the shop's initial, set at a slight angle.
 *  - on: inked
 *  - new: just added; white ring, inks in (not under reduced motion)
 *  - pending: about to be added (staff preview); white disc
 *  - empty: dashed outline
 */
export function InkStamp({ state, initial, index, showNumber = false, dense = false, inkDelayMs, onLight = false }: InkStampProps) {
  if (state === "empty") {
    return (
      <span
        aria-hidden="true"
        className={cx(
          "grid aspect-square w-full place-items-center rounded-full border-dashed text-small font-semibold",
          onLight ? "border-line-strong text-muted" : "border-on-brand/50 text-on-brand/70",
          dense ? "border-1.5" : "border-2",
        )}
      >
        {showNumber ? index + 1 : null}
      </span>
    );
  }

  const isNew = state === "new";
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={cx("aspect-square w-full", (isNew || inkDelayMs !== undefined) && "motion-safe:animate-ink-in")}
      style={{ rotate: `${stampRotation(index)}deg`, animationDelay: inkDelayMs !== undefined ? `${inkDelayMs}ms` : undefined }}
    >
      <circle
        cx="24"
        cy="24"
        r="23"
        className={cx(state === "pending" ? "fill-on-brand" : "fill-reward", isNew && "stroke-on-brand")}
        strokeWidth={isNew ? 3 : undefined}
      />
      <circle
        cx="24"
        cy="24"
        r={isNew ? 17.5 : 18.5}
        fill="none"
        className="stroke-reward-ink"
        strokeOpacity={0.38}
        strokeWidth={dense ? 1.6 : 1.3}
        strokeDasharray={dense ? "2.4 2.4" : "2.2 2.2"}
      />
      <text x="24" y="31" textAnchor="middle" className="fill-reward-ink font-display" fontWeight={700} fontSize={19}>
        {initial}
      </text>
    </svg>
  );
}

const COLUMNS = { 5: "grid-cols-5", 8: "grid-cols-8", 10: "grid-cols-10" } as const;
const GAPS = { xs: "gap-1", sm: "gap-1.5", ms: "gap-2", md: "gap-2.5" } as const;

type InkStampGridProps = {
  total: number;
  have: number;
  initial: string;
  /** Stamps about to be added (staff preview). */
  adding?: number;
  /** How many of `have` were just added. */
  fresh?: number;
  columns?: keyof typeof COLUMNS;
  gap?: keyof typeof GAPS;
  showNumbers?: boolean;
  dense?: boolean;
  onLight?: boolean;
  /** Ink the inked stamps in one by one: first delay and gap between them (ms). */
  stagger?: { delayMs: number; stepMs: number };
  /** Read by screen readers instead of the drawings, e.g. "3 of 10 stamps". */
  label: string;
};

/** A card's stamps laid out in rows, as on the canvas tickets. */
export function InkStampGrid({
  total,
  have,
  initial,
  adding,
  fresh,
  columns = 5,
  gap = "md",
  showNumbers,
  dense,
  stagger,
  onLight,
  label,
}: InkStampGridProps) {
  return (
    <div role="img" aria-label={label} className={cx("relative grid", COLUMNS[columns], GAPS[gap])}>
      {stampStates(total, have, { adding, fresh }).map((state, i) => (
        <InkStamp
          key={i}
          state={state}
          initial={initial}
          index={i}
          showNumber={showNumbers}
          dense={dense}
          onLight={onLight}
          inkDelayMs={stagger && state !== "empty" ? stagger.delayMs + i * stagger.stepMs : undefined}
        />
      ))}
    </div>
  );
}
