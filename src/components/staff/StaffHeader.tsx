"use client";

import Link from "next/link";
import { useI18n } from "@/components/I18nProvider";
import { cx, focusRing, shopInitial } from "@/components/ds";

const darkButton = cx("flex h-touch min-w-touch flex-none items-center justify-center gap-2 rounded-md bg-night-raised px-3 text-ui font-semibold text-on-night no-underline", focusRing);

/** Switch language and open shop setup, for the dark till header. */
export function TillHeaderActions() {
  const { t, locale, setLocale } = useI18n();
  return (
    <>
      <button type="button" onClick={() => setLocale(locale === "ar" ? "en" : "ar")} aria-label={t.common.switchLanguage} className={darkButton}>
        {t.common.switchLanguageShort}
      </button>
      <Link href="/setup" className={darkButton}>
        {t.staff.setupLink}
      </Link>
    </>
  );
}

/** Shop initial, "Till" and the shop name, on the dark till screen. */
export function StaffHeader({ shopName }: { shopName: string }) {
  const { t } = useI18n();
  return (
    <header className="flex items-center gap-2.5">
      <span aria-hidden="true" className="grid size-10 flex-none place-items-center rounded-full bg-brand font-display font-bold text-on-brand">
        {shopInitial(shopName)}
      </span>
      <div className="flex min-w-0 flex-grow flex-col">
        <h1 className="font-display text-lead font-semibold">{t.till.title}</h1>
        <span className="truncate text-note text-night-muted">{shopName}</span>
      </div>
      <TillHeaderActions />
    </header>
  );
}

/** The gold "double stamps today" banner. */
export function DoubleDayBanner({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <p className={cx("flex items-center gap-2.5 rounded-md bg-reward px-3.5 py-2.5 text-ui font-semibold text-reward-ink", className)}>
      <svg viewBox="0 0 48 48" aria-hidden="true" className="size-5 flex-none">
        <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="4" />
        <text x="24" y="31" textAnchor="middle" fontWeight={700} fontSize={20} fill="currentColor" className="font-display">
          2
        </text>
      </svg>
      {t.till.doubleToday}
    </p>
  );
}
