import Link from "next/link";
import { cx, focusRing } from "./cx";

/** Button looks from the canvas (Design system sheet, setup, staff till). */
const VARIANTS = {
  /** The one main action on a screen. Shop brand colour. */
  primary: "h-button rounded-lg bg-brand font-display text-button-lg font-semibold text-on-brand",
  /** Secondary confirm, on light screens. */
  dark: "h-field rounded-field bg-ink font-display text-lead font-semibold text-on-night",
  /** Rewards and offers. Shop reward colour. */
  reward: "h-field rounded-field bg-reward font-display text-lead font-bold text-reward-ink",
  /** Send on WhatsApp. */
  whatsapp: "h-field rounded-field bg-success text-lead font-semibold text-on-success",
  /** Plain, quiet action. */
  ghost: "h-12 rounded-md border border-line bg-surface text-lead font-semibold text-ink",
  /** The big gold till button staff find instantly. */
  till: "h-till rounded-ticket-sm bg-reward font-display text-till font-bold text-reward-ink shadow-till",
} as const;

export type ButtonVariant = keyof typeof VARIANTS;

type CommonProps = {
  variant?: ButtonVariant;
  /** Full width of its container (default). */
  block?: boolean;
  className?: string;
  children: React.ReactNode;
};

type ButtonAsButton = CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type ButtonAsLink = CommonProps & { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">;

export function buttonClass(variant: ButtonVariant = "primary", block = true, className?: string): string {
  return cx(
    "inline-flex select-none items-center justify-center gap-2 px-4 text-center no-underline transition-opacity duration-control disabled:opacity-60 aria-disabled:opacity-60",
    focusRing,
    VARIANTS[variant],
    block && "w-full",
    className,
  );
}

export function Button(props: ButtonAsButton | ButtonAsLink) {
  if (props.href !== undefined) {
    const { variant, block = true, className, children, href, ...rest } = props;
    return (
      <Link href={href} className={buttonClass(variant, block, className)} {...rest}>
        {children}
      </Link>
    );
  }
  const { variant, block = true, className, children, type = "button", ...rest } = props;
  return (
    <button type={type} className={buttonClass(variant, block, className)} {...rest}>
      {children}
    </button>
  );
}
