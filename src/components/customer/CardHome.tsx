"use client";

import { useI18n } from "@/components/I18nProvider";
import Confetti from "@/components/Confetti";
import { DockedSheet, Icon, InkStampGrid, Ticket, TicketRow, cx, shopInitial } from "@/components/ds";
import { CardQR } from "./CardQR";
import { ShopHeader, headerButtonClass } from "./ShopHeader";
import type { CustomerCard, CustomerShop } from "./types";

/**
 * The card home (Card artboard): the ticket with its stamps and reward stub,
 * and the code panel docked at the bottom for the counter.
 */
export function CardHome({
  shop,
  card,
  cardId,
  onOpenOptions,
  celebration,
}: {
  shop: CustomerShop;
  card: CustomerCard;
  cardId: string;
  onOpenOptions: () => void;
  /** Shown over the card right after staff serve a reward. */
  celebration?: string | null;
}) {
  const { t } = useI18n();
  const c = t.customer;
  const reward = shop.rewardName ?? t.defaults.reward;
  const { stampsEarned: have, stampsRequired: total } = card;
  const left = Math.max(0, total - have);

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-phone flex-col gap-3.5 overflow-hidden bg-canvas pt-14 text-ink">
      {celebration && (
        <>
          <Confetti />
          <p role="status" className="absolute inset-x-4.5 top-3 z-10 rounded-md bg-brand px-4 py-2 text-center text-small font-semibold text-on-brand motion-safe:animate-celebrate-in">
            {celebration}
          </p>
        </>
      )}

      <ShopHeader
        name={shop.name}
        logoUrl={shop.logoUrl}
        subtitle={c.welcomeBack}
        className="px-4.5"
        trailing={
          <button type="button" onClick={onOpenOptions} className={cx(headerButtonClass, "text-ink")}>
            <Icon name="more" className="size-4.5" />
            {c.options}
          </button>
        }
      />

      <Ticket
        perforated
        patternTicks
        className="mx-4.5"
        stub={
          <>
            <Icon name="cup" strokeWidth={1.8} className="size-7.5" />
            <div className="flex flex-grow flex-col">
              <span className="text-note font-semibold opacity-75">{c.yourReward}</span>
              <span className="font-display text-title-3 font-semibold">{reward}</span>
            </div>
            <span className="text-note font-semibold opacity-75">{c.tornAt(total)}</span>
          </>
        }
      >
        <TicketRow className="flex items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-note font-semibold tracking-eyebrow opacity-80">{c.stampCard}</span>
            <span dir="ltr" className="text-end font-display text-hero font-bold">
              {have}
              <span className="text-title-2 font-medium opacity-65"> / {total}</span>
            </span>
          </div>
          <span className="max-w-reward-copy text-end text-ui font-medium leading-snug opacity-90">
            {c.leftParts(reward)[0]}
            <b className="text-reward">{left}</b>
            {c.leftParts(reward)[1]}
          </span>
        </TicketRow>
        <InkStampGrid total={total} have={have} fresh={0} initial={shopInitial(shop.name)} showNumbers label={t.ds.stampsOf(have, total)} />
      </Ticket>

      {shop.doubleStampsToday && (
        <p className="mx-4.5 rounded-md bg-reward-soft px-3.5 py-2.5 text-ui font-semibold text-reward-soft-ink">{c.doubleToday}</p>
      )}

      <DockedSheet>
        <div className="flex w-full items-center gap-4.5">
          <CardQR value={cardId} label={t.card.qrLabel} className="size-qr-card" />
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="font-display text-lead font-semibold">{c.codeTitle}</span>
            {card.phoneHint && (
              <span className="font-mono text-code-lg font-semibold">
                <bdi dir="ltr" className="tracking-code">{card.phoneHint}</bdi>
              </span>
            )}
            <span className="text-note text-muted">{card.phoneHint ? c.codeHintPhone : c.codeHintScan}</span>
          </div>
        </div>
      </DockedSheet>
    </main>
  );
}
