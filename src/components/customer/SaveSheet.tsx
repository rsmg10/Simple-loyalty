"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { Badge, BottomSheet, Button, cx, focusRing } from "@/components/ds";
import type { InstallMode } from "@/lib/install-prompt";

type SaveOption = "home" | "apple" | "google";

type SaveSheetProps = {
  open: boolean;
  onClose: () => void;
  cardId: string;
  /** How this browser can add a home-screen icon (null: it can't). */
  installMode: InstallMode | null;
  onInstall: () => Promise<boolean>;
  appleWalletEnabled: boolean;
  googleWalletEnabled: boolean;
};

/**
 * "Save the card on your phone" (Save artboard): a home-screen icon, or a
 * wallet pass where the shop has them turned on. Options that aren't
 * available here stay visible but greyed, with the reason.
 */
export function SaveSheet({ open, onClose, cardId, installMode, onInstall, appleWalletEnabled, googleWalletEnabled }: SaveSheetProps) {
  const { t } = useI18n();
  const s = t.customer.save;
  const available: Record<SaveOption, boolean> = {
    home: installMode !== null,
    apple: appleWalletEnabled,
    google: googleWalletEnabled,
  };
  const firstAvailable = (["home", "apple", "google"] as const).find((id) => available[id]) ?? "home";
  const [pick, setPick] = useState<SaveOption>(firstAvailable);
  const [busy, setBusy] = useState(false);
  const [googleError, setGoogleError] = useState(false);
  const current = available[pick] ? pick : firstAvailable;

  const options: { id: SaveOption; glyph: string; title: string; body: string; tag?: string; iconClass: string }[] = [
    { id: "home", glyph: "+", title: s.homeTitle, body: s.homeBody, tag: s.homeTag, iconClass: "bg-brand text-on-brand" },
    { id: "apple", glyph: "▤", title: s.appleTitle, body: s.appleBody, iconClass: "bg-ink text-on-night" },
    { id: "google", glyph: "▤", title: s.googleTitle, body: s.googleBody, iconClass: "bg-ink text-on-night" },
  ];

  const homeInstructions =
    installMode && installMode !== "native"
      ? { ios: t.install.ios, "android-manual": t.install.androidManual, "in-app": t.install.inApp }[installMode]
      : null;

  async function confirm() {
    if (current === "home") {
      if (installMode === "native" && (await onInstall())) onClose();
      return;
    }
    if (current === "apple") {
      window.location.href = `/api/cards/${cardId}/apple-wallet`;
      return;
    }
    setBusy(true);
    setGoogleError(false);
    try {
      const res = await fetch(`/api/cards/${cardId}/google-wallet`);
      if (!res.ok) throw new Error("google wallet");
      const { saveUrl } = (await res.json()) as { saveUrl: string };
      window.location.href = saveUrl;
    } catch {
      setGoogleError(true);
    } finally {
      setBusy(false);
    }
  }

  const cta = current === "home" ? s.addIcon : s.addWallet;
  // Browsers without an install prompt get instructions instead of a button.
  const showCta = !(current === "home" && installMode !== "native");

  return (
    <BottomSheet open={open} onClose={onClose} title={s.title} description={s.body} titleSize="lg" closeLabel={t.ds.close}>
      <div role="radiogroup" aria-label={s.title} className="flex flex-col gap-3">
        {options.map((o) => {
          const enabled = available[o.id];
          const on = enabled && o.id === current;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-disabled={!enabled}
              onClick={() => enabled && setPick(o.id)}
              className={cx(
                "flex items-center gap-3 rounded-lg p-3 text-start text-ink",
                on ? "border-2 border-brand bg-surface-selected" : "border border-line bg-surface",
                !enabled && "opacity-55",
                focusRing,
              )}
            >
              <span aria-hidden="true" className={cx("grid size-12 flex-none place-items-center rounded-md font-display text-button-lg font-bold", enabled ? o.iconClass : "bg-canvas text-subtle")}>
                {o.glyph}
              </span>
              <span className="flex min-w-0 flex-grow flex-col gap-0.5">
                <span className="flex flex-wrap items-center gap-2">
                  <b className="font-display text-lead font-semibold">{o.title}</b>
                  {o.tag && enabled && (
                    <Badge tone="ready" className="px-2 py-0.5 text-micro">
                      {o.tag}
                    </Badge>
                  )}
                </span>
                <span className="text-small leading-snug text-muted">{enabled ? o.body : s.unavailable}</span>
              </span>
              <span aria-hidden="true" className={cx("size-5.5 flex-none rounded-full", on ? "border-7 border-brand" : "border-2 border-line-strong")} />
            </button>
          );
        })}
      </div>
      {current === "home" && homeInstructions && <p className="rounded-md bg-canvas p-3 text-small text-body">{homeInstructions}</p>}
      {googleError && <p className="text-small text-error">{t.wallet.googleError}</p>}
      {showCta && (
        <Button variant="dark" size="lg" onClick={confirm} disabled={busy || !available[current]}>
          {cta}
        </Button>
      )}
    </BottomSheet>
  );
}
