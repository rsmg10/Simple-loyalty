"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import LanguageToggle from "@/components/LanguageToggle";
import {
  Badge,
  BottomNav,
  BottomSheet,
  Button,
  Chip,
  DockedSheet,
  Icon,
  InkStamp,
  InkStampGrid,
  ListGroup,
  ListRow,
  ProgressSteps,
  Segmented,
  Stepper,
  Ticket,
  TicketRow,
  Toggle,
  ToggleTrack,
  shopInitial,
  type BottomNavItem,
  type StampState,
} from "@/components/ds";

const TOTAL = 10;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-title-3 font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}

export function ComponentsGallery() {
  const { t } = useI18n();
  const d = t.devComponents;
  const initial = shopInitial(d.sampleShop);

  const [have, setHave] = useState(6);
  const [adding, setAdding] = useState(1);
  const [stamps, setStamps] = useState(10);
  const [chip, setChip] = useState(0);
  const [on, setOn] = useState(true);
  const [welcome, setWelcome] = useState(false);
  const [view, setView] = useState<"customer" | "staff">("customer");
  const [sheetOpen, setSheetOpen] = useState(false);

  const navItems: BottomNavItem[] = (["today", "offers", "customers", "shop", "more"] as const).map((id) => ({
    id,
    label: t.ownerNav[id],
    href: "#nav",
    icon: id,
  }));

  const stampStatesShown: [StampState, string][] = [
    ["on", t.ds.stamped],
    ["new", t.ds.newStamp],
    ["pending", t.ds.pendingStamp],
    ["empty", t.ds.emptyStamp],
  ];

  return (
    <main className="mx-auto flex min-h-screen max-w-phone flex-col gap-6 bg-canvas pb-6 pt-6 text-ink">
      <header className="flex items-start justify-between gap-3 px-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-title-1 font-bold">{d.title}</h1>
          <p className="text-small text-muted">{d.intro}</p>
        </div>
        <LanguageToggle />
      </header>

      <div className="flex flex-col gap-6 px-4.5">
        <Section title={d.ticket}>
          <Ticket
            perforated
            patternTicks
            stub={
              <>
                <Icon name="cup" strokeWidth={1.8} className="size-7.5" />
                <div className="flex flex-grow flex-col">
                  <span className="text-note font-semibold opacity-75">{d.yourReward}</span>
                  <span className="font-display text-title-3 font-semibold">{d.sampleReward}</span>
                </div>
                <span className="text-note font-semibold opacity-75">{d.rewardAt(TOTAL)}</span>
              </>
            }
          >
            <TicketRow className="flex items-end justify-between gap-3">
              <span dir="ltr" className="font-display text-hero font-bold">
                {have}
                <span className="text-title-2 font-medium opacity-65"> / {TOTAL}</span>
              </span>
            </TicketRow>
            <InkStampGrid total={TOTAL} have={have} fresh={1} initial={initial} showNumbers label={t.ds.stampsOf(have, TOTAL)} />
          </Ticket>
          <Stepper value={have} onChange={setHave} min={0} max={TOTAL} decreaseLabel={t.ds.less} increaseLabel={t.ds.more} />

          <Ticket
            size="md"
            className="shadow-ticket-sm"
            stub={
              <span className="flex w-full justify-between">
                <span>
                  <b>{d.sampleReward}</b>
                </span>
                <span dir="ltr">
                  {Math.min(TOTAL, have + adding)} / {TOTAL}
                </span>
              </span>
            }
          >
            <InkStampGrid total={TOTAL} have={have} adding={adding} initial={initial} columns={10} gap="xs" dense label={t.ds.stampsOf(have + adding, TOTAL)} />
          </Ticket>

          <div className="w-1/2">
            <Ticket size="sm" stub={d.rewardLine(d.sampleReward)}>
              <TicketRow className="flex justify-between text-note">
                <span>{d.sampleShop}</span>
                <b dir="ltr">3 / 5</b>
              </TicketRow>
              <InkStampGrid total={5} have={3} fresh={1} initial={initial} gap="sm" label={t.ds.stampsOf(3, 5)} />
            </Ticket>
          </div>
        </Section>

        <Section title={d.stamps}>
          <div className="grid grid-cols-4 gap-3 rounded-panel bg-brand p-3 text-on-brand">
            {stampStatesShown.map(([state, label], i) => (
              <div key={state} className="flex flex-col items-center gap-1.5">
                <div className="w-12">
                  <InkStamp state={state} initial={initial} index={i} showNumber />
                </div>
                <span className="text-note">{label}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title={d.buttons}>
          <Button variant="primary">{d.primary}</Button>
          <Button variant="dark">{d.dark}</Button>
          <Button variant="reward">{d.reward}</Button>
          <Button variant="whatsapp">{d.whatsapp}</Button>
          <Button variant="ghost">{d.ghost}</Button>
          <Button variant="till">{d.till}</Button>
          <Button variant="primary" disabled>
            {d.primary}
          </Button>
        </Section>

        <Section title={d.controls}>
          <div className="flex flex-wrap gap-2">
            {[d.selected, d.unselected, d.sampleReward].map((label, i) => (
              <Chip key={label} selected={chip === i} onClick={() => setChip(i)}>
                {label}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="ready">{d.ready}</Badge>
            <Badge tone="offer">{d.offerToday}</Badge>
            <Badge tone="info">{d.info}</Badge>
            <Badge tone="paused">{d.paused}</Badge>
          </div>
          <div className="flex items-center gap-3">
            <Toggle checked={on} onChange={setOn} label={d.toggleLabel} />
            <Toggle checked={!on} onChange={(v) => setOn(!v)} label={d.toggleLabel} />
            <Toggle checked={false} onChange={() => {}} label={d.toggleLabel} disabled />
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={welcome}
            onClick={() => setWelcome(!welcome)}
            className="flex items-center gap-3 rounded-lg bg-surface px-3.5 py-3 text-start text-ink"
          >
            <span className="flex flex-grow flex-col">
              <span className="text-body-base font-semibold">{d.toggleLabel}</span>
              <span className="text-note text-muted">{d.toggleHint}</span>
            </span>
            <ToggleTrack checked={welcome} />
          </button>
          <Segmented
            label={d.controls}
            value={view}
            onChange={setView}
            options={[
              { id: "customer", label: d.customerView },
              { id: "staff", label: d.staffView },
            ]}
          />
          <div className="rounded-panel bg-surface p-2.5">
            <Segmented
              track="canvas"
              label={d.controls}
              value={view}
              onChange={setView}
              options={[
                { id: "customer", label: d.customerView },
                { id: "staff", label: d.staffView },
              ]}
            />
          </div>
        </Section>

        <Section title={d.stepper}>
          <div className="flex items-center gap-3 rounded-lg bg-surface py-2.5 pe-2.5 ps-3.5">
            <div className="flex flex-grow flex-col">
              <span className="text-body-base font-semibold">{d.stampsCount}</span>
              <span className="text-note text-muted">{d.stampsHint}</span>
            </div>
            <Stepper value={stamps} onChange={setStamps} min={4} max={20} decreaseLabel={t.ds.less} increaseLabel={t.ds.more} />
          </div>
          <Stepper size="lg" value={adding} onChange={setAdding} min={1} max={TOTAL} decreaseLabel={t.ds.less} increaseLabel={t.ds.more} note={d.stampsToAdd} />
        </Section>

        <Section title={d.list}>
          <ListGroup>
            <ListRow title={d.rowSettings} href="#list" />
            <ListRow title={d.rowStaff} value={d.rowStaffValue} href="#list" />
            <ListRow title={d.rowLanguage} value={d.rowLanguageValue} href="#list" />
          </ListGroup>
          <ListGroup>
            {(
              [
                ["quiet", "091 602 7310", d.rowGoneQuiet],
                ["waiting", "092 870 1143", d.rowRewardWaiting],
                ["near", "094 455 0098", d.rowNearReward],
              ] as const
            ).map(([stripe, phone, why]) => (
              <ListRow
                key={phone}
                stripe={stripe}
                title={
                  <span dir="ltr" className="block text-end font-mono">
                    {phone}
                  </span>
                }
                subtitle={why}
                trailing={
                  <a href="#list" aria-label={d.whatsapp} className="grid size-touch flex-none place-items-center rounded-control bg-success text-on-success">
                    <Icon name="whatsapp" className="size-5" />
                  </a>
                }
              />
            ))}
          </ListGroup>
        </Section>

        <Section title={d.progress}>
          <ProgressSteps step={3} total={5} label={t.ds.stepOf(3, 5)} back={{ href: "#progress", label: t.ds.back }} />
        </Section>

        <Section title={d.sheet}>
          <Button variant="ghost" onClick={() => setSheetOpen(true)}>
            {d.openSheet}
          </Button>
        </Section>
      </div>

      <div className="flex flex-col gap-6">
        <DockedSheet>
          <div className="flex w-full items-center gap-4.5">
            <div className="grid size-qr-card flex-none place-items-center rounded-sm bg-canvas" aria-hidden="true" />
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="font-display text-lead font-semibold">{d.codePanelTitle}</span>
              <span dir="ltr" className="text-end font-mono text-code-lg font-semibold tracking-code">
                482 917
              </span>
              <span className="text-note text-muted">{d.codePanelHint}</span>
            </div>
          </div>
        </DockedSheet>
        <div>
          <h2 className="px-4.5 pb-3 font-display text-title-3 font-semibold">{d.nav}</h2>
          <BottomNav items={navItems} activeId="today" label={t.ownerNav.label} />
        </div>
      </div>

      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title={d.sheetTitle} closeLabel={t.ds.close}>
        <p className="text-body-base text-body">{d.sheetBody}</p>
        <Button variant="whatsapp" onClick={() => setSheetOpen(false)}>
          {d.whatsapp}
        </Button>
        <button type="button" onClick={() => setSheetOpen(false)} className="min-h-touch text-ui text-muted">
          {t.ds.close}
        </button>
      </BottomSheet>
    </main>
  );
}
