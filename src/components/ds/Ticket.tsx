import { TilePattern } from "./TilePattern";
import { cx } from "./cx";

const SIZES = {
  /** Card home. */
  lg: {
    frame: "rounded-ticket shadow-ticket-lg",
    body: "gap-3.5 px-4.5 pb-4 pt-4.5",
    stub: "gap-3 px-4.5 pb-3.5 pt-1.5",
    inset: "inset-x-4.5",
    notch: "h-notch",
    notchDot: "size-notch top-px",
  },
  /** The new card on the join screen. */
  join: {
    frame: "rounded-xl shadow-ticket-join",
    body: "gap-3 p-4",
    stub: "justify-between gap-3 px-4 pb-3 pt-1 text-ui",
    inset: "inset-x-4",
    notch: "h-notch-sm",
    notchDot: "size-notch-sm top-0",
  },
  /** Staff till, setup and editor previews. */
  md: {
    frame: "rounded-ticket-sm shadow-ticket",
    body: "gap-2.5 px-4 py-3.5",
    stub: "gap-3 px-4 py-2 text-ui",
    inset: "inset-x-4",
    notch: "h-notch",
    notchDot: "size-notch top-px",
  },
  /** Thumbnails (design system sheet, lists). */
  sm: {
    frame: "rounded-panel",
    body: "gap-2 p-3",
    stub: "gap-2 px-3 py-1.75 text-note font-semibold",
    inset: "inset-x-3",
    notch: "h-notch",
    notchDot: "size-notch top-px",
  },
} as const;

type TicketProps = {
  children: React.ReactNode;
  /** The reward stub under the card. */
  stub?: React.ReactNode;
  size?: keyof typeof SIZES;
  /** Draw the perforated tear line with round notches between card and stub. */
  perforated?: boolean;
  /** Add the small ticks between tiles (card home pattern). */
  patternTicks?: boolean;
  /** Background behind the ticket, used to cut the notches. */
  notchClassName?: string;
  className?: string;
  style?: React.CSSProperties;
  bodyClassName?: string;
  stubClassName?: string;
};

/**
 * The card is a ticket: the shop's brand colour with the tile pattern, and a
 * reward stub in the shop's reward colour. Colours come from the shop theme
 * (brand-*, reward-*), so each owner's colours apply.
 */
export function Ticket({
  children,
  stub,
  size = "lg",
  perforated = false,
  patternTicks = false,
  notchClassName = "bg-canvas",
  className,
  style,
  bodyClassName,
  stubClassName,
}: TicketProps) {
  const s = SIZES[size];
  return (
    <div className={cx("flex flex-col overflow-hidden", s.frame, className)} style={style}>
      <div className={cx("relative flex flex-col bg-brand text-on-brand", s.body, bodyClassName)}>
        <TilePattern ticks={patternTicks} />
        {children}
      </div>
      {stub && perforated && (
        <div aria-hidden="true" className={cx("relative bg-gradient-to-b from-brand from-50% to-reward to-50%", s.notch)}>
          <span className={cx("absolute start-0 rounded-full ltr:-translate-x-1/2 rtl:translate-x-1/2", s.notchDot, notchClassName)} />
          <span className={cx("absolute end-0 rounded-full ltr:translate-x-1/2 rtl:-translate-x-1/2", s.notchDot, notchClassName)} />
          <span className={cx("absolute top-1/2 border-t-2 border-dashed border-ink/[.28]", s.inset)} />
        </div>
      )}
      {stub && <div className={cx("flex items-center bg-reward text-reward-ink", s.stub, stubClassName)}>{stub}</div>}
    </div>
  );
}

/** Children of the ticket body sit above the pattern. */
export function TicketRow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx("relative", className)}>{children}</div>;
}
