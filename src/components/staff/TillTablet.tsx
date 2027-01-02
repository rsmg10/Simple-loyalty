"use client";

import { useId } from "react";
import { useI18n } from "@/components/I18nProvider";
import { Badge, Button, Icon, InkStampGrid, Stepper, Ticket, TicketRow, cx, focusRing, hitArea, shopInitial } from "@/components/ds";
import { size } from "@/design/tokens";
import type { CardRecord } from "@/lib/card-store";
import { previewAdded, type TillDone, type TillLogEntry } from "@/lib/till";
import { CameraScanner, ScanFrame } from "./CameraScanner";
import { Keypad } from "./Keypad";
import { LookupField } from "./LookupField";
import { TillHeaderActions } from "./StaffHeader";

export type TillTabletProps = {
  shopName: string;
  reward: string;
  doubleToday: boolean;
  value: string;
  onChange: (value: string) => void;
  onKey: (key: string) => void;
  onSubmit: () => void;
  notFound: boolean;
  cameraOpen: boolean;
  cameraError: boolean;
  onToggleCamera: () => void;
  onCode: (code: string) => void;
  onCameraError: () => void;
  /** The card being served, if any. */
  card: CardRecord | null;
  count: number;
  maxCount: number;
  onCount: (count: number) => void;
  onStamp: () => void;
  onRedeem: () => void;
  /** The last action, shown above the card until the next customer. */
  done: TillDone | null;
  undone: boolean;
  onNext: () => void;
  busy: boolean;
  log: TillLogEntry[];
  formatTime: (at: number) => string;
  canUndoAt: (at: number) => boolean;
  onUndo: (eventId: string) => void;
};

/** The counter tablet (Till artboard, 1024×768): keypad on one side, the customer's card and the session log on the other. */
export function TillTablet(p: TillTabletProps) {
  const { t } = useI18n();
  const fieldId = useId();
  const card = p.card;
  const adding = p.done ? 0 : previewAdded(p.count, p.doubleToday);

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-canvas text-ink">
      <header className="flex items-center gap-3.5 bg-ink px-6 py-3.5 text-on-night">
        <span aria-hidden="true" className="grid size-10 flex-none place-items-center rounded-full bg-brand font-display font-bold text-on-brand">
          {shopInitial(p.shopName)}
        </span>
        <h1 className="font-display text-button-lg font-semibold">
          {p.shopName} · {t.till.title}
        </h1>
        {p.doubleToday && (
          <Badge tone="reward" className="px-3 py-1.5 text-small">
            {t.till.doubleToday}
          </Badge>
        )}
        <span className="flex-grow" />
        <TillHeaderActions />
      </header>

      <div className="grid min-h-0 flex-grow gap-5 px-6 pb-6 pt-5" style={{ gridTemplateColumns: `${size["till-keypad"]} minmax(0, 1fr)` }}>
        <div className="flex min-h-0 flex-col gap-3">
          <label htmlFor={fieldId} className="text-small font-semibold text-muted">
            {t.till.lookupLabelTablet}
          </label>
          <LookupField id={fieldId} size="lg" value={p.value} onChange={p.onChange} onSubmit={p.onSubmit} searchLabel={t.till.search} />
          {p.notFound && (
            <p role="alert" className="text-small font-semibold text-error">
              {t.staff.notFoundBody}
            </p>
          )}
          {p.cameraOpen ? (
            <div className="relative flex h-camera flex-col items-center justify-end overflow-hidden rounded-xl bg-night-deep pb-3.5">
              {!p.cameraError && <CameraScanner active onCode={p.onCode} onError={p.onCameraError} />}
              {!p.cameraError && <ScanFrame />}
              <span className="relative text-small text-night-text">{p.cameraError ? t.staff.cameraUnavailable : t.till.cameraHint}</span>
            </div>
          ) : (
            <Keypad onKey={p.onKey} tone="light" size="lg" />
          )}
          <Button variant="dark" size="lg" className="mt-auto" onClick={p.onToggleCamera}>
            {p.cameraOpen ? t.till.closeCamera : t.till.scanWithCamera}
          </Button>
        </div>

        <div className="flex min-h-0 min-w-0 flex-col gap-3.5">
          {p.undone && (
            <p role="status" className="rounded-panel bg-surface px-4.5 py-3.5 text-body-base font-semibold">
              {t.staff.undone}
            </p>
          )}
          {card ? (
            <>
              <div className="flex items-center gap-3 rounded-panel bg-surface px-4.5 py-3.5">
                <span className="font-mono text-code-lg font-semibold">
                  <bdi dir="ltr">{card.phoneHint ?? t.till.card}</bdi>
                </span>
                {card.rewardsAvailable > 0 && <Badge tone="ready">{t.till.rewardsSaved(card.rewardsAvailable)}</Badge>}
                {p.done && (
                  <Badge tone={p.done.kind === "redeem" || p.done.completed > 0 ? "offer" : "ready"}>
                    {p.done.kind === "redeem" ? t.till.summaryRedeem : t.till.summaryStamp(p.done.added)}
                  </Badge>
                )}
              </div>
              <div className="grid gap-3.5" style={{ gridTemplateColumns: "minmax(0, 1.25fr) minmax(0, 1fr)" }}>
                <Ticket
                  size="md"
                  bodyClassName="gap-3 p-4"
                  stubClassName="justify-between py-2.5"
                  stub={
                    <>
                      <b>{card.rewardsAvailable > 0 ? t.till.rewardsSaved(card.rewardsAvailable) : t.till.left(Math.max(0, card.stampsRequired - card.stampsEarned - adding))}</b>
                      <span>{p.reward}</span>
                    </>
                  }
                >
                  <TicketRow className="flex items-baseline justify-between">
                    <span className="text-small opacity-85">{p.done ? t.till.cardProgress : t.till.currentCard}</span>
                    <span dir="ltr" className="font-display text-count-md font-bold">
                      {Math.min(card.stampsRequired, card.stampsEarned + adding)}
                      <span className="text-lead opacity-65"> / {card.stampsRequired}</span>
                    </span>
                  </TicketRow>
                  <InkStampGrid
                    total={card.stampsRequired}
                    have={card.stampsEarned}
                    adding={adding}
                    initial={shopInitial(p.shopName)}
                    gap="ms"
                    label={t.ds.stampsOf(card.stampsEarned + adding, card.stampsRequired)}
                  />
                </Ticket>
                <div className="flex flex-col gap-2.5">
                  {p.done ? (
                    <button type="button" onClick={p.onNext} className={cx("min-h-till-lg flex-grow rounded-ticket-sm bg-ink font-display text-title-1 font-semibold text-on-night", focusRing)}>
                      {t.till.next}
                    </button>
                  ) : (
                    <>
                      <Stepper
                        size="tablet"
                        value={p.count}
                        onChange={p.onCount}
                        min={1}
                        max={p.maxCount}
                        decreaseLabel={t.staff.fewerStamps}
                        increaseLabel={t.staff.moreStamps}
                        note={p.doubleToday ? t.till.doubledNote : t.till.stampsNote}
                      />
                      <button
                        type="button"
                        onClick={p.onStamp}
                        disabled={p.busy}
                        className={cx("min-h-till-lg flex-grow rounded-ticket-sm bg-reward font-display text-title-1 font-bold text-reward-ink shadow-till disabled:opacity-60", focusRing)}
                      >
                        {t.staff.addStamps(p.count)}
                      </button>
                    </>
                  )}
                  {card.rewardsAvailable > 0 && (
                    <button
                      type="button"
                      onClick={p.onRedeem}
                      disabled={p.busy}
                      className={cx("h-14 rounded-field border-2 border-reward bg-surface font-display text-lead font-semibold text-reward-soft-ink disabled:opacity-60", focusRing)}
                    >
                      {t.staff.useReward}
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            !p.undone && (
              <div className="grid place-items-center rounded-panel bg-surface px-4.5 py-10 text-center text-body-base text-muted">{t.till.cameraHint}</div>
            )
          )}

          <section className="flex min-h-0 flex-grow flex-col gap-0.5 overflow-hidden rounded-panel bg-surface px-4.5 py-3">
            <h2 className="pb-1.5 text-small font-semibold text-muted">{t.till.recent}</h2>
            {p.log.length === 0 && <p className="text-small text-muted">{t.till.recentEmpty}</p>}
            {p.log.map((entry) => (
              <div key={entry.eventId} className="flex min-h-touch items-center gap-3 border-t border-canvas text-ui">
                <span aria-hidden="true" className="grid size-7 flex-none place-items-center rounded-full bg-canvas text-note font-bold text-muted">
                  {entry.kind === "redeem" ? <Icon name="cup" className="size-4" /> : `+${entry.added}`}
                </span>
                <span className={cx("flex-grow", entry.undone && "text-muted line-through")}>
                  {entry.kind === "redeem" ? t.till.summaryRedeem : t.till.summaryStamp(entry.added)}
                  {entry.phoneHint && (
                    <>
                      {" · "}
                      <bdi dir="ltr" className="font-mono">
                        {entry.phoneHint}
                      </bdi>
                    </>
                  )}
                </span>
                <span className="text-note text-muted">{p.formatTime(entry.at)}</span>
                {!entry.undone && p.canUndoAt(entry.at) && (
                  <button
                    type="button"
                    onClick={() => p.onUndo(entry.eventId)}
                    disabled={p.busy}
                    className={cx("relative h-chip rounded-sm border border-line bg-surface px-3 text-small font-semibold text-brand disabled:opacity-60", hitArea, focusRing)}
                  >
                    {t.till.undo}
                  </button>
                )}
              </div>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}
