"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { BottomSheet, Button, StampDots, Stepper, TilePattern, cx } from "@/components/ds";
import type { ActivityJson } from "@/lib/activity";
import type { CustomerDetailJson } from "@/lib/customer-detail";
import { whatsAppUrl } from "@/lib/customer-list";
import { formatPhone } from "@/lib/phone";
import { BackButton, OwnerScreen, StatTile, WhatsAppButton } from "./parts";

export type CustomerDetailProps = {
  customer: CustomerDetailJson;
  reward: string;
  formatDate: (iso: string) => string;
  formatDateTime: (iso: string) => string;
  busy: boolean;
  onBack: () => void;
  onSetStamps: (stamps: number) => Promise<boolean>;
  onDelete: () => void;
};

export const ACTIVITY_BADGE: Record<ActivityJson["kind"], string> = {
  stamp: "bg-brand-soft text-brand",
  redeem: "bg-reward-soft text-reward-soft-ink",
  adjust: "bg-canvas text-muted",
};

/** One customer (CustomerDetail artboard): their card, numbers, stamp correction, history, delete. */
export function CustomerDetailScreen(p: CustomerDetailProps) {
  const { t } = useI18n();
  const d = t.ownerApp.detail;
  const c = p.customer;
  const [editing, setEditing] = useState(false);
  const [stamps, setStamps] = useState(c.stampsEarned);
  const left = Math.max(0, c.stampsRequired - c.stampsEarned);

  function badge(e: ActivityJson): string {
    if (e.kind === "redeem") return "★";
    const n = e.stampsAdded + e.bonusStamps;
    return n < 0 ? `−${-n}` : `+${n}`;
  }
  function what(e: ActivityJson): string {
    const base = e.kind === "redeem" ? d.redeem(e.staffName) : e.kind === "adjust" ? d.adjust : d.stamp(e.stampsAdded + e.bonusStamps, e.staffName);
    return e.undone ? `${base} · ${d.undone}` : base;
  }

  return (
    <OwnerScreen className="pb-5">
      <header className="flex items-center gap-2.5">
        <BackButton onClick={p.onBack} label={t.ds.back} />
        <div className="flex min-w-0 flex-grow flex-col">
          <span className="font-mono text-button-lg font-semibold">
            <bdi dir="ltr">{c.phone ? formatPhone(c.phone) : d.noPhone}</bdi>
          </span>
          <span className="text-note text-muted">{d.since(p.formatDate(c.createdAt))}</span>
        </div>
        {c.phone && <WhatsAppButton href={whatsAppUrl(c.phone)} label={d.whatsapp} />}
      </header>

      <div className="overflow-hidden rounded-panel">
        <div className="relative flex flex-col gap-2 bg-brand px-3.5 py-3 text-on-brand">
          <TilePattern />
          <div className="relative flex items-baseline justify-between">
            <span className="text-small opacity-85">{d.currentCard}</span>
            <b dir="ltr" className="font-display text-reward-title">
              {c.stampsEarned} / {c.stampsRequired}
            </b>
          </div>
          <StampDots total={c.stampsRequired} have={c.stampsEarned} label={t.ds.stampsOf(c.stampsEarned, c.stampsRequired)} />
        </div>
        <div className="bg-reward px-3.5 py-1.75 text-small font-semibold text-reward-ink">{c.rewardsAvailable > 0 ? d.ready : d.left(left, p.reward)}</div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <StatTile value={c.visits} label={d.visits} />
        <StatTile value={c.redemptions - c.rewardsAvailable} label={d.rewardsUsed} />
        <StatTile value={c.lifetimeStamps} label={d.lifetime} />
      </div>

      <Button variant="ghost" className="text-ui" onClick={() => setEditing(true)}>
        {d.editStamps}
      </Button>

      <section className="flex flex-col rounded-panel bg-surface px-3.5 py-1">
        <h2 className="py-2 text-small font-semibold text-muted">{d.history}</h2>
        {c.history.length === 0 && <p className="border-t border-canvas py-3 text-small text-muted">{d.noHistory}</p>}
        {c.history.map((e) => (
          <div key={e.id} className="flex min-h-row-md items-center gap-2.5 border-t border-canvas text-ui">
            <span aria-hidden="true" dir="ltr" className={cx("grid size-7.5 flex-none place-items-center rounded-full text-note font-bold", ACTIVITY_BADGE[e.kind])}>
              {badge(e)}
            </span>
            <span className={cx("flex-grow", e.undone && "text-muted")}>{what(e)}</span>
            <span className="whitespace-nowrap text-note text-muted">{p.formatDateTime(e.createdAt)}</span>
          </div>
        ))}
      </section>

      <button type="button" onClick={p.onDelete} className="mt-auto min-h-touch text-ui font-semibold text-error">
        {d.delete}
      </button>

      <BottomSheet open={editing} onClose={() => setEditing(false)} title={d.editTitle} closeLabel={t.ds.close}>
        <Stepper size="lg" value={stamps} onChange={setStamps} min={0} max={c.stampsRequired - 1} decreaseLabel={t.ds.less} increaseLabel={t.ds.more} />
        <Button
          variant="primary"
          disabled={p.busy}
          onClick={async () => {
            if (await p.onSetStamps(stamps)) setEditing(false);
          }}
        >
          {d.save}
        </Button>
      </BottomSheet>
    </OwnerScreen>
  );
}
