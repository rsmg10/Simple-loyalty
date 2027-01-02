"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { Button, Segmented, cx, focusRing } from "@/components/ds";
import { toggleDay, weekdayName, weekOrder } from "@/lib/owner-offers";
import { RewardForm, type RewardDraft } from "./RewardForm";
import { OwnerScreen, SubHeader } from "./parts";

/** Edit the main card's reward and stamp count. */
export function RewardEditorScreen({
  initial,
  saving,
  error,
  onBack,
  onSave,
}: {
  initial: RewardDraft;
  saving: boolean;
  error: string | null;
  onBack: () => void;
  onSave: (draft: RewardDraft) => void;
}) {
  const { t } = useI18n();
  const [draft, setDraft] = useState(initial);
  return (
    <OwnerScreen className="pb-5">
      <SubHeader title={t.ownerApp.reward.title} onBack={onBack} backLabel={t.ds.back} />
      <RewardForm value={draft} onChange={setDraft} showWelcome={false} />
      {error && (
        <p role="alert" className="text-small font-semibold text-error">
          {error}
        </p>
      )}
      <Button variant="primary" className="mt-auto" disabled={saving} onClick={() => onSave(draft)}>
        {t.ownerApp.reward.save}
      </Button>
    </OwnerScreen>
  );
}

/** Double stamps on chosen weekdays (OfferEdit artboard), previewed as the customer and the till see it. */
export function DoubleEditorScreen({
  shopName,
  initialDays,
  saving,
  error,
  onBack,
  onSave,
  onStop,
}: {
  shopName: string;
  initialDays: number[];
  saving: boolean;
  error: string | null;
  onBack: () => void;
  onSave: (days: number[]) => void;
  onStop: () => void;
}) {
  const { t, locale } = useI18n();
  const d = t.ownerApp.double;
  const [days, setDays] = useState(initialDays);
  const [view, setView] = useState<"customer" | "staff">("customer");
  const firstDay = weekOrder().find((day) => days.includes(day));
  const dayName = firstDay !== undefined ? weekdayName(firstDay, locale) : "";
  const running = initialDays.length > 0;

  return (
    <OwnerScreen className="pb-5">
      <SubHeader title={d.title} onBack={onBack} backLabel={t.ds.back} />

      <div className="flex flex-col gap-2 rounded-panel bg-surface p-2.5">
        <Segmented
          track="canvas"
          label={d.title}
          value={view}
          onChange={setView}
          options={[
            { id: "customer", label: d.customerView },
            { id: "staff", label: d.staffView },
          ]}
        />
        {view === "customer" ? (
          <>
            <div className="overflow-hidden rounded-field">
              <div className="flex items-center justify-between bg-brand px-3 py-2.5 text-small text-on-brand">
                <span>{shopName}</span>
                <b dir="ltr" className="font-display text-button-lg">
                  6 / 10
                </b>
              </div>
              <div className="bg-reward px-3 py-2 text-small font-bold text-reward-ink">{d.banner(dayName)}</div>
            </div>
            <span className="text-note text-muted">{d.customerNote}</span>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-2 rounded-field bg-ink px-3 py-2.5 text-on-night">
              <div className="rounded-sm bg-reward px-2.5 py-1.5 text-note font-bold text-reward-ink">{d.banner(dayName)}</div>
              <div className="flex items-center justify-between text-small">
                <span>{d.staffStart}</span>
                <b className="font-display text-sheet-title">2</b>
              </div>
            </div>
            <span className="text-note text-muted">{d.staffNote}</span>
          </>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-small font-semibold text-muted">{d.days}</span>
        <div className="grid grid-cols-7 gap-1.25">
          {weekOrder().map((day) => {
            const on = days.includes(day);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={on}
                aria-label={weekdayName(day, locale)}
                onClick={() => setDays((list) => toggleDay(list, day))}
                className={cx("h-stepper rounded-control text-note font-bold", on ? "bg-brand text-on-brand" : "bg-surface text-muted", focusRing)}
              >
                {weekdayName(day, locale, "short")}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex min-h-field items-center justify-between rounded-lg bg-surface px-3.5 text-ui">
        <span>{d.duration}</span>
        <b>{d.untilStopped}</b>
      </div>

      {error && (
        <p role="alert" className="text-small font-semibold text-error">
          {error}
        </p>
      )}
      <div className="mt-auto flex flex-col gap-2">
        <Button variant="primary" disabled={saving || days.length === 0} onClick={() => onSave(days)}>
          {running ? d.save : d.start}
        </Button>
        {running && (
          <button type="button" onClick={onStop} disabled={saving} className="min-h-touch text-ui font-semibold text-error">
            {d.stop}
          </button>
        )}
      </div>
    </OwnerScreen>
  );
}
