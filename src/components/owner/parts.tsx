import { Icon, cx, focusRing } from "@/components/ds";

/** Scrolling content area of an owner tab, above the bottom navigation. */
export function OwnerScreen({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx("flex min-h-0 flex-grow flex-col gap-3 overflow-y-auto px-4 pb-3 pt-13", className)}>{children}</div>;
}

export function PageTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h1 className="font-display text-title-1 font-bold">{children}</h1>
      {aside && <span className="text-small text-muted">{aside}</span>}
    </div>
  );
}

/** A number with a label under it, on a white tile. */
export function StatTile({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col rounded-field bg-surface px-3 py-2.5">
      <span className="font-display text-title-2 font-semibold">{value}</span>
      <span className="text-micro text-muted">{label}</span>
    </div>
  );
}

/** Square sea-blue WhatsApp link. */
export function WhatsAppButton({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={label} className={cx("grid size-touch flex-none place-items-center rounded-control bg-success text-on-success", focusRing)}>
      <Icon name="whatsapp" className="size-5" />
    </a>
  );
}

/** White square back button at the start of a header. */
export function BackButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className={cx("grid size-touch flex-none place-items-center rounded-md bg-surface text-ink", focusRing)}>
      <Icon name="chevronBack" strokeWidth={2.2} className="size-5" />
    </button>
  );
}

/** Back button and title at the top of a screen opened from a tab (editors, staff). */
export function SubHeader({ title, onBack, backLabel, aside }: { title: string; onBack: () => void; backLabel: string; aside?: React.ReactNode }) {
  return (
    <header className="flex items-center gap-2.5">
      <BackButton onClick={onBack} label={backLabel} />
      <h1 className="flex-grow font-display text-title-2 font-bold leading-tight">{title}</h1>
      {aside}
    </header>
  );
}
