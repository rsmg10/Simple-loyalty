import Link from "next/link";
import { Icon } from "./icons";
import { cx, focusRing } from "./cx";

/** A white panel holding rows separated by hairlines. */
export function ListGroup({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx("flex flex-col rounded-panel bg-surface px-3.5", className)}>{children}</div>;
}

const STRIPES = {
  /** Close to the reward. */
  near: "bg-reward",
  /** A reward is waiting. */
  waiting: "bg-success",
  /** Gone quiet. */
  quiet: "bg-subtle",
  /** An occasion is coming (birthday). */
  occasion: "bg-brand",
} as const;

export type StripeTone = keyof typeof STRIPES;

type ListRowProps = {
  title: React.ReactNode;
  /** Second line under the title. */
  subtitle?: React.ReactNode;
  /** Short value at the end (e.g. "3 people"). */
  value?: React.ReactNode;
  /** Coloured stripe at the start; the subtitle carries the same meaning in words. */
  stripe?: StripeTone;
  /** Control at the end instead of the chevron (a button, a toggle). */
  trailing?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  /** Draw the hairline above the first row too (a list under a heading). */
  dividerFirst?: boolean;
  /** Danger rows (delete) use the error colour. */
  tone?: "default" | "danger";
  className?: string;
};

/**
 * One row in a ListGroup: settings links (title, value, chevron) or people
 * (stripe, title, subtitle, action). Rows after the first get a hairline.
 */
export function ListRow({ title, subtitle, value, stripe, trailing, href, onClick, dividerFirst = false, tone = "default", className }: ListRowProps) {
  const body = (
    <>
      {stripe && <span aria-hidden="true" className={cx("block h-stripe-h w-stripe-w flex-none rounded", STRIPES[stripe])} />}
      <span className="flex min-w-0 flex-grow flex-col text-start">
        <span className={cx(subtitle ? "text-ui font-semibold" : "text-body-base font-medium", tone === "danger" ? "text-error" : "text-ink")}>{title}</span>
        {subtitle && <span className="text-note text-muted">{subtitle}</span>}
      </span>
      {value && <span className="text-small text-muted">{value}</span>}
      {trailing ?? ((href || onClick) && <Icon name="chevronForward" className="size-4 text-subtle" />)}
    </>
  );
  const row = cx(
    "flex w-full items-center border-t border-canvas no-underline",
    !dividerFirst && "first:border-t-0",
    stripe ? "min-h-14 gap-2.5" : "min-h-row gap-3",
    className,
  );
  if (href) {
    return (
      <Link href={href} className={cx(row, focusRing)}>
        {body}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cx(row, focusRing)}>
        {body}
      </button>
    );
  }
  return <div className={row}>{body}</div>;
}
