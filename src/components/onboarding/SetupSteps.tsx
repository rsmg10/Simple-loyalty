"use client";

import { useI18n } from "@/components/I18nProvider";
import { Button, Icon, ProgressSteps, StampDots, TextField, TilePattern, cx, focusRing, shopInitial } from "@/components/ds";
import { RewardForm, type RewardDraft } from "@/components/owner/RewardForm";
import { cardColorSwatches } from "@/design/tokens";
import { buildTheme, toCssVars } from "@/design/theme";
import { ONBOARDING_STEPS, SHOP_TYPES, type ShopType } from "@/lib/onboarding";

/** The frame every setup step shares: progress, title, content, and the main button at the bottom. */
export function SetupFrame({
  step,
  onBack,
  title,
  body,
  children,
  next,
  nextDisabled,
  onNext,
  secondary,
}: {
  step: number;
  onBack?: () => void;
  title: string;
  body?: string;
  children: React.ReactNode;
  next: string;
  nextDisabled?: boolean;
  onNext: () => void;
  secondary?: React.ReactNode;
}) {
  const { t } = useI18n();
  return (
    <main className="mx-auto flex min-h-dvh max-w-phone flex-col gap-4 bg-canvas px-4.5 pb-6 pt-13 text-ink">
      <ProgressSteps
        step={step}
        total={ONBOARDING_STEPS}
        label={t.ds.stepOf(step, ONBOARDING_STEPS)}
        back={onBack ? { onClick: onBack, label: t.ds.back } : undefined}
        aside={t.onboarding.setupTitle}
      />
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-count-sm font-bold leading-tight">{title}</h1>
        {body && <p className="text-body-base text-muted">{body}</p>}
      </div>
      {children}
      <div className="mt-auto flex flex-col gap-1.5">
        <Button variant="primary" disabled={nextDisabled} onClick={onNext}>
          {next}
        </Button>
        {secondary}
      </div>
    </main>
  );
}

// Icons for the shop types (SetupType artboard).
const TYPE_ICONS: Record<ShopType, string> = {
  cafe: "M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3",
  sweets: "M4 21h16M5 21v-7h14v7M5 17c2 1 3.5 1 5 0s3-1 5 0 3 1 4 0M12 14v-3M12 8.5c-1-1-1-2.2 0-3.5 1 1.3 1 2.5 0 3.5Z",
  juice: "M7 8h10l-1.5 13h-7ZM10 8l1-5h3M7.5 12h9",
  barber: "M8.5 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM8.5 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM8 7.5 20 17M8 16.5 20 7",
  food: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  other: "M4 9l1.5-5h13L20 9M4 9h16v11H4zM10 20v-5h4v5",
};

/** Step 1 (SetupType): pick the kind of shop. */
export function TypeStep({ value, onChange, onNext }: { value: ShopType | null; onChange: (t: ShopType) => void; onNext: () => void }) {
  const { t } = useI18n();
  const o = t.onboarding.type;
  return (
    <SetupFrame step={1} title={o.title} body={o.body} next={t.onboarding.next} nextDisabled={!value} onNext={onNext}>
      <div role="radiogroup" aria-label={o.title} className="grid grid-cols-2 gap-3">
        {SHOP_TYPES.map((type) => {
          const on = value === type;
          return (
            <button
              key={type}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(type)}
              className={cx(
                "flex min-h-type-tile flex-col items-start gap-2.5 rounded-panel p-4 text-start text-ink",
                on ? "border-2 border-brand bg-surface-selected" : "border border-line bg-surface",
                focusRing,
              )}
            >
              <span aria-hidden="true" className={cx("grid size-touch place-items-center rounded-md", on ? "bg-brand text-on-brand" : "bg-canvas text-brand")}>
                <svg viewBox="0 0 24 24" className="size-6">
                  <path d={TYPE_ICONS[type]} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="font-display text-lead font-semibold">{o.names[type]}</span>
              <span className="text-note text-muted">{o.examples[type]}</span>
            </button>
          );
        })}
      </div>
    </SetupFrame>
  );
}

/** Step 2 (SetupBrand): name, web address and card colour, with a live preview. */
export function BrandStep(p: {
  name: string;
  onName: (v: string) => void;
  slug: string;
  onSlug: (v: string) => void;
  slugValid: boolean;
  slugError: string | null;
  editingSlug: boolean;
  onEditSlug: () => void;
  rootDomain: string;
  color: string | null;
  onColor: (c: string) => void;
  reward: string;
  stampsRequired: number;
  welcomeBonus: number;
  onBack: () => void;
  onNext: () => void;
}) {
  const { t } = useI18n();
  const b = t.onboarding.brand;
  const theme = buildTheme(p.color, null);
  const shownName = p.name.trim() || t.onboarding.type.names.cafe;
  return (
    <SetupFrame step={2} onBack={p.onBack} title={b.title} next={t.onboarding.next} nextDisabled={!p.name.trim() || !p.slugValid} onNext={p.onNext}>
      <div style={toCssVars(theme)} className="overflow-hidden rounded-ticket-sm shadow-ticket">
        <div className="relative flex flex-col gap-3 bg-brand p-4 text-on-brand">
          <TilePattern />
          <div className="relative flex items-center gap-2.5">
            <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-on-brand font-display text-button-lg font-bold text-brand">
              {shopInitial(shownName)}
            </span>
            <span className="flex-grow font-display text-button-lg font-semibold">{shownName}</span>
            <span className="text-note opacity-85">{t.settingsExtra.themePreview}</span>
          </div>
          <StampDots total={p.stampsRequired} have={p.welcomeBonus} label={t.ds.stampsOf(p.welcomeBonus, p.stampsRequired)} />
        </div>
        <div className="bg-reward px-4 py-2 text-small font-semibold text-reward-ink">
          {p.reward}
          {t.till.rewardAtSuffix(p.stampsRequired)}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <TextField label={b.name} value={p.name} onChange={(e) => p.onName(e.target.value)} />
        {p.editingSlug ? (
          <TextField
            label={b.slugLabel}
            hint={b.slugHint}
            error={p.slugError}
            value={p.slug}
            onChange={(e) => p.onSlug(e.target.value.toLowerCase())}
            mono
            autoCapitalize="off"
          />
        ) : (
          <span className="text-note text-muted">
            {b.link}:{" "}
            <b dir="ltr" className="font-mono font-medium text-brand">
              {p.slug || "…"}.{p.rootDomain}
            </b>{" "}
            ·{" "}
            <button type="button" onClick={p.onEditSlug} className="font-semibold text-brand underline">
              {b.change}
            </button>
          </span>
        )}
      </div>

      <div className="flex items-center gap-3 rounded-lg bg-surface p-3">
        <span aria-hidden="true" className="grid size-logo-drop flex-none place-items-center rounded-full border-2 border-dashed border-line-strong text-muted">
          <Icon name="more" className="size-5" />
        </span>
        <div className="flex flex-col">
          <span className="text-body-base font-semibold">{b.logo}</span>
          <span className="text-note text-muted">{b.logoLater}</span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-small font-semibold text-muted">{b.color}</span>
        <div className="flex flex-wrap gap-3">
          {cardColorSwatches.map((s) => {
            const on = (p.color ?? cardColorSwatches[0].color) === s.color;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                aria-label={t.onboarding.swatches[s.id]}
                onClick={() => p.onColor(s.color)}
                className={cx("size-touch rounded-full border-3 border-canvas", on ? "ring-2 ring-ink" : "ring-1 ring-line", focusRing)}
                style={{ background: s.color }}
              />
            );
          })}
        </div>
      </div>
    </SetupFrame>
  );
}

/** Step 3 (SetupReward): the reward, stamps and welcome stamps. */
export function RewardStep({ value, onChange, onBack, onNext }: { value: RewardDraft; onChange: (v: RewardDraft) => void; onBack: () => void; onNext: () => void }) {
  const { t } = useI18n();
  return (
    <SetupFrame step={3} onBack={onBack} title={t.onboarding.reward.title} next={t.onboarding.next} onNext={onNext}>
      <RewardForm value={value} onChange={onChange} />
    </SetupFrame>
  );
}

/** Manager PIN shown as boxes (at least four) over a real numeric input. */
function PinBoxes({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const boxes = Math.max(4, Math.min(8, value.length + (value.length < 8 && value.length >= 4 ? 1 : 0)));
  return (
    <div dir="ltr" className="relative grid gap-2.5" style={{ gridTemplateColumns: `repeat(${boxes}, minmax(0, 1fr))` }}>
      {Array.from({ length: boxes }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={cx("grid h-14 place-items-center rounded-md border-2 text-count-sm", i < value.length ? "border-brand text-ink" : "border-line text-line-strong")}
        >
          {i < value.length ? "•" : "_"}
        </span>
      ))}
      <input
        aria-label={label}
        inputMode="numeric"
        autoComplete="new-password"
        maxLength={8}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
        className="absolute inset-0 h-full w-full cursor-text opacity-0"
      />
    </div>
  );
}

export type StaffDraft = { name: string; pin: string };

/** Step 4 (SetupStaff): the manager PIN and each staff member's own PIN. */
export function StaffStep(p: {
  managerPin: string;
  onManagerPin: (v: string) => void;
  staff: StaffDraft[];
  onStaff: (list: StaffDraft[]) => void;
  onAddStaff: () => void;
  shopName: string;
  busy: boolean;
  error: string | null;
  onBack: () => void;
  onNext: () => void;
}) {
  const { t } = useI18n();
  const s = t.onboarding.staff;
  const pinOk = /^\d{4,8}$/.test(p.managerPin);
  const share = (m: StaffDraft) =>
    `https://wa.me/?text=${encodeURIComponent(t.ownerApp.staff.pinMessage(p.shopName, m.name.trim(), m.pin))}`;
  return (
    <SetupFrame
      step={4}
      onBack={p.onBack}
      title={s.title}
      body={s.body}
      next={p.busy ? t.onboarding.creating : t.onboarding.next}
      nextDisabled={!pinOk || p.busy}
      onNext={p.onNext}
      secondary={
        <button
          type="button"
          disabled={!pinOk || p.busy}
          onClick={() => {
            p.onStaff([]);
            p.onNext();
          }}
          className="min-h-touch text-ui text-muted disabled:opacity-60"
        >
          {s.later}
        </button>
      }
    >
      <section className="flex flex-col gap-2.5 rounded-panel bg-surface p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-body-base font-semibold">{s.managerPin}</span>
          <span className="text-note text-muted">{s.managerPinNote}</span>
        </div>
        <PinBoxes value={p.managerPin} onChange={p.onManagerPin} label={s.managerPinLabel} />
      </section>

      <section className="flex flex-col rounded-panel bg-surface px-3.5 py-1.5">
        <h2 className="py-2 text-body-base font-semibold">{s.list}</h2>
        {p.staff.map((m, i) => (
          <div key={i} className="flex min-h-row-staff items-center gap-2.5 border-t border-canvas">
            <span aria-hidden="true" className="grid size-9 flex-none place-items-center rounded-full bg-reward-soft font-bold text-reward-soft-ink">
              {m.name.trim() ? shopInitial(m.name) : "؟"}
            </span>
            <div className="flex min-w-0 flex-grow flex-col">
              <input
                value={m.name}
                placeholder={s.namePlaceholder}
                aria-label={s.namePlaceholder}
                onChange={(e) => p.onStaff(p.staff.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                className="min-w-0 border-0 bg-transparent font-semibold text-ink outline-none"
              />
              <span className="text-note text-muted">
                {s.pin}{" "}
                <b dir="ltr" className="font-mono tracking-code text-ink">
                  {m.pin}
                </b>
              </span>
            </div>
            <a
              href={m.name.trim() ? share(m) : undefined}
              target="_blank"
              rel="noreferrer"
              aria-disabled={!m.name.trim()}
              className={cx("flex h-touch flex-none items-center rounded-control bg-success-soft px-3 text-small font-bold text-success no-underline", !m.name.trim() && "pointer-events-none opacity-55")}
            >
              {s.send}
            </a>
          </div>
        ))}
        <button type="button" onClick={p.onAddStaff} className="flex min-h-14 items-center gap-2.5 border-t border-canvas text-body-base font-semibold text-brand first:border-t-0">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-full border-2 border-dashed border-brand text-sheet-title">
            +
          </span>
          {s.add}
        </button>
      </section>
      <p className="text-note leading-relaxed text-muted">{s.note}</p>
      {p.error && (
        <p role="alert" className="text-small font-semibold text-error">
          {p.error}
        </p>
      )}
    </SetupFrame>
  );
}

const READY_ICONS = {
  poster: "M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z",
  till: "M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5ZM10.5 18.5h3",
  tryIt: "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18",
  nfc: "M6 8a8 8 0 0 1 0 8M10 6a12 12 0 0 1 0 12M14 4a16 16 0 0 1 0 16",
} as const;

/** Step 5 (SetupReady): what to do before the first customer, and what was set up. */
export function ReadyStep({ shopName, summary, status, onGo }: { shopName: string; summary: string; status: "saving" | "done" | "failed"; onGo: () => void }) {
  const { t } = useI18n();
  const r = t.onboarding.ready;
  const tasks = [
    { id: "poster" as const, title: r.poster, body: r.posterBody, href: "/signage", state: r.posterState, primary: true },
    { id: "till" as const, title: r.till, body: r.tillBody, href: "/staff" },
    { id: "tryIt" as const, title: r.tryIt, body: r.tryItBody, href: "/" },
    { id: "nfc" as const, title: r.nfc, body: r.nfcBody, state: r.later, disabled: true },
  ];
  return (
    <main className="mx-auto flex min-h-dvh max-w-phone flex-col gap-4 bg-canvas px-4.5 pb-6 pt-13 text-ink">
      <ProgressSteps step={5} total={ONBOARDING_STEPS} label={t.ds.stepOf(5, ONBOARDING_STEPS)} aside={t.onboarding.setupTitle} />
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-count-sm font-bold leading-tight">{r.title(shopName)}</h1>
        <p className="text-ui text-muted">{r.body}</p>
      </div>
      <div className="flex flex-col gap-2.5">
        {tasks.map((task) => {
          const body = (
            <>
              <span aria-hidden="true" className={cx("grid size-touch flex-none place-items-center rounded-md", task.primary ? "bg-brand text-on-brand" : "bg-canvas text-brand")}>
                <svg viewBox="0 0 24 24" className="size-5.5">
                  <path d={READY_ICONS[task.id]} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="flex min-w-0 flex-grow flex-col">
                <b className="font-display text-body-base font-semibold">{task.title}</b>
                <span className="text-note text-muted">{task.body}</span>
              </span>
              {task.state && <span className={cx("whitespace-nowrap text-note font-bold", task.primary ? "text-brand" : "text-muted")}>{task.state}</span>}
            </>
          );
          const cls = cx("flex items-center gap-3 rounded-lg bg-surface p-3.5 text-ink no-underline", task.primary ? "border-2 border-brand" : "border border-line", focusRing);
          return task.href ? (
            <a key={task.id} href={task.href} target="_blank" rel="noreferrer" className={cls}>
              {body}
            </a>
          ) : (
            <div key={task.id} className={cx(cls, "opacity-55")}>
              {body}
            </div>
          );
        })}
      </div>
      <div className="flex flex-col gap-1.5 rounded-lg bg-brand-soft p-3.5 text-small leading-relaxed text-brand-deep">
        <b className="text-ui">{r.summaryTitle}</b>
        <span role="status">{status === "saving" ? r.saving : status === "failed" ? r.saveFailed : summary}</span>
      </div>
      <Button variant="dark" size="xl" className="mt-auto" disabled={status === "saving"} onClick={onGo}>
        {r.go}
      </Button>
    </main>
  );
}
