"use client";

import { useI18n } from "@/components/I18nProvider";
import { cx } from "@/components/ds";
import type { ActivityJson } from "@/lib/activity";
import { ACTIVITY_BADGE } from "./CustomerDetailScreen";
import { OwnerScreen, SubHeader } from "./parts";

/** Every stamp, reward and correction across the shop, newest first, with who did it. */
export function ActivityScreen({ events, formatDateTime, onBack }: { events: ActivityJson[]; formatDateTime: (iso: string) => string; onBack: () => void }) {
  const { t } = useI18n();
  const d = t.ownerApp.detail;
  return (
    <OwnerScreen className="pb-5">
      <SubHeader title={t.ownerApp.shop.activity} onBack={onBack} backLabel={t.ds.back} />
      <section className="flex flex-col rounded-panel bg-surface px-3.5 py-1">
        {events.length === 0 && <p className="py-3 text-small text-muted">{d.noHistory}</p>}
        {events.map((e) => {
          const n = e.stampsAdded + e.bonusStamps;
          const what = e.kind === "redeem" ? d.redeem(e.staffName) : e.kind === "adjust" ? d.adjust : d.stamp(n, e.staffName);
          return (
            <div key={e.id} className="flex min-h-row-md items-center gap-2.5 border-t border-canvas text-ui first:border-t-0">
              <span aria-hidden="true" dir="ltr" className={cx("grid size-7.5 flex-none place-items-center rounded-full text-note font-bold", ACTIVITY_BADGE[e.kind])}>
                {e.kind === "redeem" ? "★" : n < 0 ? `−${-n}` : `+${n}`}
              </span>
              <span className={cx("flex min-w-0 flex-grow flex-col", e.undone && "text-muted")}>
                <span>{e.undone ? `${what} · ${d.undone}` : what}</span>
                <bdi dir="ltr" className="font-mono text-note text-muted">
                  {e.customer}
                </bdi>
              </span>
              <span className="whitespace-nowrap text-note text-muted">{formatDateTime(e.createdAt)}</span>
            </div>
          );
        })}
      </section>
    </OwnerScreen>
  );
}
