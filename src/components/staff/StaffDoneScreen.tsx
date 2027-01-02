"use client";

import { useI18n } from "@/components/I18nProvider";
import Confetti from "@/components/Confetti";
import { Badge, Icon, InkStampGrid, cx, focusRing, shopInitial } from "@/components/ds";
import { product } from "@/config/product";
import type { TillDone } from "@/lib/till";

export type DoneProps = {
  shopName: string;
  reward: string;
  done: TillDone;
  /** Time of the action, already formatted ("10:42"). */
  time: string;
  canUndo: boolean;
  busy: boolean;
  onRedeem: () => void;
  onUndo: () => void;
  onNext: () => void;
};

const nextButton = cx(
  "flex h-18 items-center justify-center rounded-panel bg-ink font-display text-button-xl font-semibold text-on-night",
  focusRing,
);

/**
 * After the action (StaffReward artboard): what to hand over, the card now,
 * "next customer", and undo for the undo window.
 */
export function StaffDoneScreen(p: DoneProps) {
  const { t } = useI18n();
  const { done } = p;
  const { card } = done;
  const served = done.kind === "redeem";
  const completed = done.kind === "stamp" && done.completed > 0;

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-phone flex-col gap-3.5 bg-canvas px-4 pb-5 pt-13 text-ink">
      {(served || completed) && <Confetti />}
      <header className="flex items-center gap-2.5">
        <span className="flex-grow font-mono text-sheet-title font-semibold">
          <bdi dir="ltr">{card.phoneHint ?? t.till.card}</bdi>
        </span>
        <Badge tone="onSurface" className="py-1.25 font-semibold">
          {p.time}
        </Badge>
      </header>

      {served || completed ? (
        <section className="torn-top-lg relative flex flex-col items-center gap-2.5 overflow-hidden rounded-ticket bg-reward px-5 py-5.5 text-center text-reward-ink">
          <span className="text-small font-bold opacity-75">{served ? t.till.serveNow : t.staff.cardComplete(done.completed)}</span>
          <Icon name="cup" strokeWidth={1.6} className="size-16" />
          <span className="font-display text-celebrate font-bold">{p.reward}</span>
          <span className="text-ui">{served ? t.till.fromSaved : t.till.cardComplete}</span>
        </section>
      ) : (
        <section className="flex flex-col items-center gap-2.5 rounded-ticket bg-success-soft px-5 py-5.5 text-center text-success">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-16">
            <path d="M5 12.5 10 17.5 19 7" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="font-display text-celebrate font-bold">{t.till.stampsAddedTitle(done.added)}</span>
        </section>
      )}

      <section className="flex flex-col gap-2 rounded-panel bg-surface p-3.5">
        <span className="text-small font-semibold text-muted">{served || completed ? t.till.newCardStarted : t.till.cardProgress}</span>
        <InkStampGrid
          total={card.stampsRequired}
          have={card.stampsEarned}
          initial={shopInitial(p.shopName)}
          columns={10}
          gap="xs"
          dense
          onLight
          label={t.ds.stampsOf(card.stampsEarned, card.stampsRequired)}
        />
        <span dir="ltr" className="font-display font-semibold rtl:text-right">
          {card.stampsEarned} / {card.stampsRequired}
        </span>
      </section>

      {completed && card.rewardsAvailable > 0 && (
        <button
          type="button"
          onClick={p.onRedeem}
          disabled={p.busy}
          className={cx("h-button-md rounded-field border-2 border-reward bg-surface font-display text-lead font-semibold text-reward-soft-ink disabled:opacity-60", focusRing)}
        >
          {t.staff.useReward}
        </button>
      )}

      <button type="button" onClick={p.onNext} className={nextButton}>
        {t.till.next}
      </button>

      {done.eventId && (
        <div className="mt-auto flex items-center gap-3 rounded-field bg-ink px-3.5 py-3 text-on-night">
          <div className="flex min-w-0 flex-grow flex-col">
            <span className="text-ui font-semibold">{served ? t.till.summaryRedeem : t.till.summaryStamp(done.added)}</span>
            <span className="text-note text-night-muted" role={done.undoFailed ? "alert" : undefined}>
              {done.undoFailed || !p.canUndo ? t.staff.undoFailed : t.till.undoWithin(product.staff.undoWindowMinutes)}
            </span>
          </div>
          {p.canUndo && !done.undoFailed && (
            <button
              type="button"
              onClick={p.onUndo}
              disabled={p.busy}
              className={cx("h-touch flex-none rounded-control bg-night-raised px-4 text-body-base font-bold text-reward disabled:opacity-60", focusRing)}
            >
              {t.till.undo}
            </button>
          )}
        </div>
      )}
    </main>
  );
}

/** After an undo: confirmation and "next customer". */
export function StaffUndoneScreen({ onNext }: { onNext: () => void }) {
  const { t } = useI18n();
  return (
    <main className="mx-auto flex min-h-dvh max-w-phone flex-col justify-center gap-3.5 bg-canvas px-4 pb-5 pt-13 text-ink">
      <h1 className="font-display text-title-1 font-bold">{t.till.undoneTitle}</h1>
      <p role="status" className="text-body-base text-body">
        {t.staff.undone}
      </p>
      <button type="button" onClick={onNext} className={nextButton}>
        {t.till.next}
      </button>
    </main>
  );
}
