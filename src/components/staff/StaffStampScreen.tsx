"use client";

import { useI18n } from "@/components/I18nProvider";
import { Badge, Button, Icon, InkStampGrid, Stepper, Ticket, TicketRow, cx, focusRing, shopInitial } from "@/components/ds";
import { product } from "@/config/product";
import type { CardRecord } from "@/lib/card-store";
import { previewAdded } from "@/lib/till";

export type StampProps = {
  shopName: string;
  reward: string;
  card: CardRecord;
  count: number;
  maxCount: number;
  doubleToday: boolean;
  busy: boolean;
  onCount: (count: number) => void;
  onStamp: () => void;
  onRedeem: () => void;
  onBack: () => void;
  /** Shown when the card was found by phone or code: hand it to the customer's phone. */
  onMoveCard?: () => void;
};

/** Confirm the visit: preview the stamps, pick how many, press the gold button (StaffStamp artboard). */
export function StaffStampScreen(p: StampProps) {
  const { t } = useI18n();
  const { stampsEarned: have, stampsRequired: total } = p.card;
  const adding = previewAdded(p.count, p.doubleToday);
  const after = Math.min(total, have + adding);

  return (
    <main className="mx-auto flex min-h-dvh max-w-phone flex-col gap-3 bg-canvas px-4 pb-5 pt-13 text-ink">
      <header className="flex items-center gap-2.5">
        <button type="button" onClick={p.onBack} aria-label={t.ds.back} className={cx("grid size-touch flex-none place-items-center rounded-md bg-surface text-ink", focusRing)}>
          <Icon name="chevronBack" strokeWidth={2.2} className="size-5.5" />
        </button>
        <div className="flex min-w-0 flex-grow flex-col">
          <span className="font-mono text-code font-semibold">
            <bdi dir="ltr">{p.card.phoneHint ?? t.till.card}</bdi>
          </span>
          {p.card.rewardsAvailable > 0 && <span className="text-note text-muted">{t.till.rewardsSaved(p.card.rewardsAvailable)}</span>}
        </div>
        {p.doubleToday && <Badge tone="offer">{t.till.doubledNote}</Badge>}
      </header>

      <Ticket
        size="md"
        className="shadow-ticket-sm"
        bodyClassName="gap-2.5 px-3.5 pb-3 pt-3.5"
        stubClassName="justify-between px-3.5 text-small"
        stub={
          <>
            <span>
              <b>{p.reward}</b>
              {t.till.rewardAtSuffix(total)}
            </span>
            <span>{t.till.left(Math.max(0, total - after))}</span>
          </>
        }
      >
        <TicketRow className="flex items-baseline justify-between">
          <span className="text-small opacity-85">{t.till.afterVisit}</span>
          <span dir="ltr" className="font-display text-count-till font-bold">
            {after}
            <span className="text-lead opacity-65"> / {total}</span>
          </span>
        </TicketRow>
        <InkStampGrid total={total} have={have} adding={adding} initial={shopInitial(p.shopName)} columns={10} gap="xs" dense label={t.ds.stampsOf(after, total)} />
      </Ticket>

      <Stepper
        size="lg"
        value={p.count}
        onChange={p.onCount}
        min={1}
        max={p.maxCount}
        decreaseLabel={t.staff.fewerStamps}
        increaseLabel={t.staff.moreStamps}
        note={p.doubleToday ? t.till.doubledNote : t.till.stampsNote}
      />

      <Button variant="till" onClick={p.onStamp} disabled={p.busy}>
        {t.staff.addStamps(p.count)}
      </Button>

      {p.card.rewardsAvailable > 0 && (
        <button
          type="button"
          onClick={p.onRedeem}
          disabled={p.busy}
          className={cx("h-button-md rounded-field border-2 border-reward bg-surface font-display text-lead font-semibold text-reward-soft-ink disabled:opacity-60", focusRing)}
        >
          {t.staff.useReward}
        </button>
      )}

      {p.onMoveCard && (
        <button type="button" onClick={p.onMoveCard} className="min-h-touch text-ui font-semibold text-brand">
          {t.staff.moveCard}
        </button>
      )}

      <span className="mt-auto text-center text-note text-muted">{t.till.undoNote(product.staff.undoWindowMinutes)}</span>
    </main>
  );
}
