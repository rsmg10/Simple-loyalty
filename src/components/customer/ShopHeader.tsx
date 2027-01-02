"use client";

import { useI18n } from "@/components/I18nProvider";
import { cx, focusRing, shopInitial } from "@/components/ds";

/** The shop's logo, or its initial on the shop colour. */
export function ShopAvatar({ name, logoUrl, size = "md" }: { name: string; logoUrl: string | null; size?: "md" | "lg" }) {
  const box = size === "lg" ? "size-14" : "size-avatar";
  if (logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- small, already-sized image from our own API
    return <img src={logoUrl} alt="" className={cx(box, "flex-none rounded-full object-cover")} />;
  }
  return (
    <span aria-hidden="true" className={cx(box, "grid flex-none place-items-center rounded-full bg-brand font-display font-bold text-on-brand", size === "lg" ? "text-title-2" : "text-button-lg")}>
      {shopInitial(name)}
    </span>
  );
}

/** Avatar, shop name, a second line, and one control at the end. */
export function ShopHeader({
  name,
  logoUrl,
  subtitle,
  trailing,
  className,
}: {
  name: string;
  logoUrl: string | null;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cx("flex items-center gap-2.5", className)}>
      <ShopAvatar name={name} logoUrl={logoUrl} />
      <div className="flex min-w-0 flex-grow flex-col">
        <h1 className="font-display text-title-3 font-semibold leading-tight text-ink">{name}</h1>
        {subtitle && <span className="text-note text-muted">{subtitle}</span>}
      </div>
      {trailing}
    </header>
  );
}

/** The quiet white 44px button used at the end of a header. */
export const headerButtonClass = cx(
  "flex h-touch min-w-touch flex-none items-center justify-center gap-1.5 rounded-md bg-surface px-3 text-small font-semibold",
  focusRing,
);

/** Switches between Arabic and English ("EN" / "ع"). */
export function LanguageButton() {
  const { locale, setLocale, t } = useI18n();
  return (
    <button
      type="button"
      onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
      aria-label={t.common.switchLanguage}
      className={cx(headerButtonClass, "text-muted")}
    >
      {t.common.switchLanguageShort}
    </button>
  );
}
