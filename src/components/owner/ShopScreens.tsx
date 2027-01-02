"use client";

import { useRef, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { Icon, StampDots, TilePattern, cx, focusRing, shopInitial } from "@/components/ds";
import { ShopAvatar } from "@/components/customer/ShopHeader";
import { buildTheme, defaultPreset, presetFor, toCssVars } from "@/design/theme";
import { themePresets } from "@/design/tokens";
import { OwnerScreen, PageTitle, SubHeader } from "./parts";

// Icons for the Shop hub rows (24×24 strokes, from the ShopHub artboard).
const ROW_ICONS = {
  staff: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4",
  posters: "M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z",
  till: "M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5ZM10.5 18.5h3",
  design: "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18",
  logo: "M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5",
  activity: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
} as const;

type HubRow = { id: keyof typeof ROW_ICONS; title: string; meta: string; href?: string; onClick?: () => void };

function HubGroup({ title, rows }: { title: string; rows: HubRow[] }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="text-small font-semibold text-muted">{title}</h2>
      <div className="flex flex-col rounded-panel bg-surface px-3.5">
        {rows.map((r) => {
          const body = (
            <>
              <span aria-hidden="true" className="grid size-hub-icon flex-none place-items-center rounded-control bg-canvas text-brand">
                <svg viewBox="0 0 24 24" className="size-5">
                  <path d={ROW_ICONS[r.id]} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="flex min-w-0 flex-grow flex-col text-start">
                <span className="text-body-base font-semibold">{r.title}</span>
                <span className="text-note text-muted">{r.meta}</span>
              </span>
              <Icon name="chevronForward" className="size-4 text-subtle" />
            </>
          );
          const cls = cx("flex min-h-row-hub w-full items-center gap-3 border-t border-canvas text-ink no-underline first:border-t-0", focusRing);
          return r.href ? (
            <a key={r.id} href={r.href} className={cls}>
              {body}
            </a>
          ) : (
            <button key={r.id} type="button" onClick={r.onClick} className={cls}>
              {body}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export type ShopHubProps = {
  shopName: string;
  logoUrl: string | null;
  host: string;
  staffCount: number;
  onOpen: (view: "design" | "staff" | "activity" | "details") => void;
  onLogo: (file: File | null) => void;
  logoError: boolean;
};

/** The Shop tab (ShopHub artboard): name and address, then what's at the till and what customers see. */
export function ShopHubScreen(p: ShopHubProps) {
  const { t } = useI18n();
  const s = t.ownerApp.shop;
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <OwnerScreen>
      <PageTitle>{s.title}</PageTitle>
      <button type="button" onClick={() => p.onOpen("details")} className={cx("flex items-center gap-3.5 rounded-panel bg-surface p-3.5 text-start text-ink", focusRing)}>
        <ShopAvatar name={p.shopName} logoUrl={p.logoUrl} size="lg" />
        <span className="flex min-w-0 flex-grow flex-col">
          <b className="font-display text-button-lg font-semibold">{p.shopName}</b>
          <span className="font-mono text-note text-muted">
            <bdi dir="ltr">{p.host}</bdi>
          </span>
        </span>
        <span className="text-small font-semibold text-brand">{s.edit}</span>
      </button>
      <HubGroup
        title={s.atTill}
        rows={[
          { id: "staff", title: s.staff, meta: s.staffMeta(p.staffCount), onClick: () => p.onOpen("staff") },
          { id: "posters", title: s.posters, meta: s.postersMeta, href: "/signage" },
          { id: "till", title: s.till, meta: s.tillMeta, href: "/staff" },
          { id: "activity", title: s.activity, meta: s.activityMeta, onClick: () => p.onOpen("activity") },
        ]}
      />
      <HubGroup
        title={s.customersSee}
        rows={[
          { id: "design", title: s.design, meta: s.designMeta, onClick: () => p.onOpen("design") },
          { id: "logo", title: s.logo, meta: p.logoError ? t.settingsExtra.logoError : s.logoMeta, onClick: () => fileRef.current?.click() },
        ]}
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          p.onLogo(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />
    </OwnerScreen>
  );
}

export type CardDesignProps = {
  shopName: string;
  reward: string;
  stampsRequired: number;
  brandColor: string | null;
  accentColor: string | null;
  saving: boolean;
  onChange: (brand: string | null, accent: string | null) => void;
  onBack: () => void;
};

/** Shop colours (CardDesign artboard): live preview in the picked colours, presets, or two colours of their own. Saves as they pick. */
export function CardDesignScreen(p: CardDesignProps) {
  const { t } = useI18n();
  const d = t.ownerApp.design;
  const x = t.settingsExtra;
  const theme = buildTheme(p.brandColor, p.accentColor);
  const picked = presetFor(p.brandColor, p.accentColor);
  const [custom, setCustom] = useState(!picked);
  const shown = Math.min(4, p.stampsRequired);

  return (
    <OwnerScreen className="pb-5">
      <SubHeader
        title={d.title}
        onBack={p.onBack}
        backLabel={t.ds.back}
        aside={<span className="text-note font-semibold text-success">{p.saving ? d.saving : d.autosave}</span>}
      />

      {/* The preview sets the picked colours as the theme variables, so brand-* and reward-* show them. */}
      <div style={toCssVars(theme)} className="overflow-hidden rounded-ticket-sm shadow-ticket-sm">
        <div className="relative flex flex-col gap-2.5 bg-brand px-4 py-3.5 text-on-brand">
          <TilePattern />
          <div className="relative flex items-center gap-2.5">
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-on-brand font-display text-ui font-bold text-brand">
              {shopInitial(p.shopName)}
            </span>
            <span className="flex-grow font-display font-semibold">{p.shopName}</span>
            <b dir="ltr" className="font-display text-sheet-title">
              {shown} / {p.stampsRequired}
            </b>
          </div>
          <StampDots total={p.stampsRequired} have={shown} label={t.ds.stampsOf(shown, p.stampsRequired)} />
        </div>
        <div className="flex justify-between bg-reward px-4 py-2 text-small font-semibold text-reward-ink">
          <span>
            {p.reward}
            {t.till.rewardAtSuffix(p.stampsRequired)}
          </span>
          <span>{x.themePreview}</span>
        </div>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="text-small font-semibold text-muted">{d.presets}</h2>
        <div className="grid grid-cols-2 gap-2">
          {themePresets.map((preset) => {
            const on = !custom && picked === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setCustom(false);
                  // The default preset is stored as null, so shops follow any future default.
                  if (preset.id === defaultPreset.id) p.onChange(null, null);
                  else p.onChange(preset.brand, preset.accent);
                }}
                className={cx("flex min-h-field items-center gap-2 rounded-md bg-surface px-2.5 text-start text-ink", on ? "border-2 border-brand" : "border border-line", focusRing)}
              >
                <span aria-hidden="true" className="flex flex-none">
                  <span className="block size-5.5 rounded-full" style={{ background: preset.brand }} />
                  <span className="-ms-1.75 block size-5.5 rounded-full ring-2 ring-surface" style={{ background: preset.accent }} />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-small font-semibold">{x.themes[preset.id]}</span>
                  {preset.id === defaultPreset.id && <span className="text-micro text-muted">{x.defaultTag}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className={cx("flex flex-col gap-2 rounded-lg bg-surface px-3.5 py-3", custom ? "border-2 border-brand" : "border border-transparent")}>
        <h2 className="text-small font-semibold">{x.customTheme}</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              ["brand", x.cardColour, theme.brand],
              ["accent", x.rewardColour, theme.accent],
            ] as const
          ).map(([which, label, value]) => (
            <label key={which} className="relative flex min-h-touch cursor-pointer items-center gap-2 text-small">
              <span aria-hidden="true" className="block h-8 w-10 flex-none rounded-swatch shadow-swatch" style={{ background: value }} />
              {label}
              <input
                type="color"
                value={value}
                onChange={(e) => {
                  setCustom(true);
                  if (which === "brand") p.onChange(e.target.value.toUpperCase(), theme.accent);
                  else p.onChange(theme.brand, e.target.value.toUpperCase());
                }}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>
          ))}
        </div>
        <span className="text-note leading-normal text-muted">{d.note}</span>
      </section>
    </OwnerScreen>
  );
}
