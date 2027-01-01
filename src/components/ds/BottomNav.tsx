import Link from "next/link";
import { Icon, type IconName } from "./icons";
import { cx, focusRing } from "./cx";

export type BottomNavItem = { id: string; label: string; href: string; icon: IconName };

/** The owner app's five tabs. The current tab is in the shop's brand colour and marked for screen readers. */
export function BottomNav({ items, activeId, label, className }: { items: BottomNavItem[]; activeId: string; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={cx("grid border-t border-line bg-surface px-1 pb-5.5 pt-2", className)} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "flex min-h-nav-item flex-col items-center justify-center gap-0.75 rounded-md text-micro font-semibold no-underline",
              active ? "text-brand" : "text-muted",
              focusRing,
            )}
          >
            <Icon name={item.icon} strokeWidth={1.9} className="size-nav-icon" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
