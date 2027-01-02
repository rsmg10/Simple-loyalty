"use client";

import { useI18n } from "@/components/I18nProvider";
import { Badge, InkStampGrid, TilePattern, shopInitial } from "@/components/ds";
import { motion } from "@/design/tokens";
import { CardQR } from "./CardQR";
import type { CustomerCard, CustomerShop } from "./types";

/**
 * A reward is waiting (Reward artboard): the full card on a dark screen and
 * the reward stub torn off it, with the code staff scan to serve it.
 */
export function RewardScreen({
  shop,
  card,
  cardId,
  onViewCard,
}: {
  shop: CustomerShop;
  card: CustomerCard;
  cardId: string;
  onViewCard: () => void;
}) {
  const { t } = useI18n();
  const r = t.customer.reward;
  const reward = shop.rewardName ?? t.defaults.reward;
  const total = card.stampsRequired;

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-phone flex-col gap-4 overflow-hidden bg-brand-deep px-5 pb-5.5 pt-14 text-on-brand">
      <TilePattern ticks faint />

      <div className="relative flex flex-col items-start gap-2">
        <Badge tone="onDark" className="px-3 py-1.25 text-small font-semibold">
          {card.rewardsAvailable > 1 ? r.moreWaiting(card.rewardsAvailable) : r.complete(total)}
        </Badge>
        <h1 className="text-balance font-display text-celebrate font-bold">{r.title(reward)}</h1>
      </div>

      <div className="relative flex flex-col">
        <div className="rounded-t-ticket-sm bg-brand px-3.5 pb-4.5 pt-3.5">
          <InkStampGrid total={total} have={total} initial={shopInitial(shop.name)} columns={10} gap="xs" dense label={t.ds.stampsOf(total, total)} />
        </div>
        <div aria-hidden="true" className="mx-3.5 h-2.5 border-t-2 border-dashed border-on-brand/35" />
        <div
          className="torn-top relative mt-1.5 flex items-center gap-3.5 rounded-b-ticket-sm bg-reward px-4.5 pb-4 pt-4.5 text-reward-ink shadow-stub motion-safe:animate-tear"
          style={{ rotate: `${motion.rewardStubTiltDeg}deg` }}
        >
          <div className="flex min-w-0 flex-grow flex-col gap-1">
            <span className="text-note font-semibold opacity-75">{r.showStaff}</span>
            <span className="font-display text-reward-title font-bold">{reward}</span>
            <span className="text-small">{r.anyVisit}</span>
            {card.phoneHint && (
              <span className="mt-0.5 font-mono text-button-lg font-semibold">
                <bdi dir="ltr" className="tracking-code">{card.phoneHint}</bdi>
              </span>
            )}
          </div>
          <CardQR value={cardId} label={r.qrLabel} className="size-qr-reward rounded-sm bg-surface p-1.25" />
        </div>
      </div>

      <div className="relative mt-auto flex flex-col gap-1.5">
        <button type="button" onClick={onViewCard} className="flex h-touch items-center justify-center text-ui font-semibold text-reward">
          {r.viewCard}
        </button>
      </div>
    </main>
  );
}
