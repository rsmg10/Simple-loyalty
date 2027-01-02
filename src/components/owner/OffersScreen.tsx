"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { BottomSheet, Button, Stepper, TilePattern, Toggle, cx, focusRing } from "@/components/ds";
import { product } from "@/config/product";
import { weekdayList } from "@/lib/owner-offers";
import { OwnerScreen, PageTitle } from "./parts";

export type OffersProps = {
  reward: string;
  stampsRequired: number;
  welcomeBonus: number;
  doubleDays: number[];
  saving: boolean;
  onEditReward: () => void;
  onEditDouble: () => void;
  onSetWelcome: (count: number) => Promise<boolean>;
  onStopDouble: () => void;
};

type Row = { id: string; badge: string; badgeClass: string; title: string; meta: string; on: boolean; onToggle?: () => void; onOpen?: () => void };

/** The offers list (Offers artboard): the main card, then welcome stamps and double days; later offers shown as coming soon. */
export function OffersScreen(p: OffersProps) {
  const { t, locale } = useI18n();
  const o = t.ownerApp.offers;
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [welcomeDraft, setWelcomeDraft] = useState(p.welcomeBonus || product.promotions.suggestedWelcomeBonus);

  const rows: Row[] = [
    {
      id: "welcome",
      badge: `+${p.welcomeBonus || product.promotions.suggestedWelcomeBonus}`,
      badgeClass: "bg-reward-soft text-reward-soft-ink",
      title: o.welcomeTitle(p.welcomeBonus),
      meta: o.welcomeMeta,
      on: p.welcomeBonus > 0,
      onToggle: () => (p.welcomeBonus > 0 ? p.onSetWelcome(0) : p.onSetWelcome(product.promotions.suggestedWelcomeBonus)),
      onOpen: () => {
        setWelcomeDraft(p.welcomeBonus || product.promotions.suggestedWelcomeBonus);
        setWelcomeOpen(true);
      },
    },
    {
      id: "double",
      badge: "×2",
      badgeClass: "bg-brand-soft text-brand",
      title: p.doubleDays.length ? o.doubleTitle(weekdayList(p.doubleDays, locale)) : o.doubleOff,
      meta: o.doubleMeta,
      on: p.doubleDays.length > 0,
      onToggle: () => (p.doubleDays.length ? p.onStopDouble() : p.onEditDouble()),
      onOpen: p.onEditDouble,
    },
    { id: "invite", badge: "+1", badgeClass: "bg-success-soft text-success", title: o.inviteTitle, meta: o.soon, on: false },
    { id: "birthday", badge: "★", badgeClass: "bg-canvas text-muted", title: o.birthdayTitle, meta: o.soon, on: false },
    { id: "surprise", badge: "؟", badgeClass: "bg-canvas text-muted", title: o.surpriseTitle, meta: o.soon, on: false },
  ];

  return (
    <OwnerScreen>
      <PageTitle>{o.title}</PageTitle>

      <button type="button" onClick={p.onEditReward} className={cx("relative flex flex-col gap-1 overflow-hidden rounded-panel bg-brand px-4 py-3.5 text-start text-on-brand", focusRing)}>
        <TilePattern />
        <span className="relative text-note font-semibold opacity-85">{o.base}</span>
        <span className="relative font-display text-offer-title font-semibold">{o.baseTitle(p.reward, p.stampsRequired)}</span>
        <span className="relative text-small opacity-85">{o.edit}</span>
      </button>

      <h2 className="mt-1 text-small font-semibold text-muted">{o.extra}</h2>
      <div className="flex flex-col rounded-panel bg-surface px-3.5">
        {rows.map((row) => {
          const enabled = Boolean(row.onToggle);
          return (
            <div key={row.id} className={cx("flex min-h-row-xl items-center gap-3 border-t border-canvas first:border-t-0", !enabled && "opacity-55")}>
              <span aria-hidden="true" dir="ltr" className={cx("grid size-10 flex-none place-items-center rounded-control font-display text-ui font-bold", row.badgeClass)}>
                {row.badge}
              </span>
              <button type="button" disabled={!row.onOpen} onClick={row.onOpen} className={cx("flex min-w-0 flex-grow flex-col text-start", focusRing)}>
                <span className="text-body-base font-semibold">{row.title}</span>
                <span className="text-note text-muted">{row.meta}</span>
              </button>
              <Toggle checked={row.on} disabled={!enabled || p.saving} onChange={() => row.onToggle?.()} label={row.on ? o.turnOff(row.title) : o.turnOn(row.title)} />
            </div>
          );
        })}
      </div>

      <BottomSheet open={welcomeOpen} onClose={() => setWelcomeOpen(false)} title={t.ownerApp.welcome.title} description={t.ownerApp.welcome.hint} closeLabel={t.ds.close}>
        <Stepper size="lg" value={welcomeDraft} onChange={setWelcomeDraft} min={1} max={product.promotions.maxWelcomeBonus} decreaseLabel={t.ds.less} increaseLabel={t.ds.more} />
        <Button
          variant="primary"
          disabled={p.saving}
          onClick={async () => {
            if (await p.onSetWelcome(welcomeDraft)) setWelcomeOpen(false);
          }}
        >
          {t.ownerApp.welcome.save}
        </Button>
      </BottomSheet>
    </OwnerScreen>
  );
}
