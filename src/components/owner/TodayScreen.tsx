"use client";

import { useI18n } from "@/components/I18nProvider";
import { ListRow, TilePattern, type StripeTone } from "@/components/ds";
import { ShopAvatar } from "@/components/customer/ShopHeader";
import { whatsAppUrl } from "@/lib/customer-list";
import { formatPhone } from "@/lib/phone";
import { daysSince, type CustomerReason, type Greeting, type MessageTarget } from "@/lib/owner-today";
import { OwnerScreen, StatTile, WhatsAppButton } from "./parts";

const STRIPE: Record<CustomerReason, StripeTone> = { waiting: "waiting", near: "near", quiet: "quiet" };

export type TodayProps = {
  shopName: string;
  logoUrl: string | null;
  greeting: Greeting;
  weekday: string;
  returning: number;
  returnRate: number | null;
  week: { visits: number; newCustomers: number; rewardsUsed: number };
  targets: MessageTarget[];
  now: Date;
};

/** The owner's home (OwnerToday artboard): how many came back, this week, and who to message. */
export function TodayScreen(p: TodayProps) {
  const { t } = useI18n();
  const d = t.ownerApp.today;
  return (
    <OwnerScreen>
      <header className="flex items-center gap-2.5">
        <ShopAvatar name={p.shopName} logoUrl={p.logoUrl} />
        <div className="flex min-w-0 flex-grow flex-col">
          <span className="font-display text-title-3 font-semibold">{d.greeting[p.greeting]}</span>
          <span className="text-note text-muted">
            {p.shopName} · {p.weekday}
          </span>
        </div>
      </header>

      <section className="relative flex flex-col gap-1 overflow-hidden rounded-xl bg-brand px-4.5 py-4 text-on-brand">
        <TilePattern />
        <span className="relative text-small opacity-85">{d.heroLabel}</span>
        <div className="relative flex items-baseline gap-2.5">
          <span className="font-display text-hero-md font-bold">{p.returning}</span>
          <span className="text-lead">{d.cameBack}</span>
        </div>
        {p.returnRate !== null && <span className="relative text-small opacity-85">{d.returnRate(p.returnRate)}</span>}
      </section>

      <div className="grid grid-cols-3 gap-2">
        <StatTile value={p.week.visits} label={d.weekVisits} />
        <StatTile value={p.week.newCustomers} label={d.weekNew} />
        <StatTile value={p.week.rewardsUsed} label={d.weekRewards} />
      </div>

      <section className="flex flex-col rounded-ticket-sm bg-surface px-3.5 py-3">
        <h2 className="pb-1.5 font-display text-lead font-semibold">{d.messageTitle}</h2>
        {p.targets.length === 0 && <p className="border-t border-canvas py-3 text-small text-muted">{d.nobody}</p>}
        <div className="flex flex-col">
          {p.targets.map((c) => (
            <ListRow
              key={c.phone}
              dividerFirst
              stripe={STRIPE[c.reason]}
              title={
                <bdi dir="ltr" className="font-mono">
                  {formatPhone(c.phone)}
                </bdi>
              }
              subtitle={c.reason === "quiet" && c.lastStampedAt ? d.reason.quiet(daysSince(c.lastStampedAt, p.now)) : c.reason === "quiet" ? d.reason.quiet(0) : d.reason[c.reason]}
              trailing={<WhatsAppButton href={whatsAppUrl(c.phone)} label={t.ownerApp.detail.whatsapp} />}
            />
          ))}
        </div>
      </section>
    </OwnerScreen>
  );
}
