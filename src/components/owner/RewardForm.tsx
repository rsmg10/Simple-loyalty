"use client";

import { useId } from "react";
import { useI18n } from "@/components/I18nProvider";
import { Chip, StampDots, Stepper, TilePattern, ToggleTrack, cx, focusRing } from "@/components/ds";
import { product } from "@/config/product";

export type RewardDraft = { rewardName: string; stampsRequired: number; welcomeBonus: number };

/**
 * The reward, how many stamps it takes and the welcome stamps, with a live
 * card preview (SetupReward artboard). Used in onboarding and in Offers.
 */
export function RewardForm({ value, onChange, showWelcome = true }: { value: RewardDraft; onChange: (next: RewardDraft) => void; showWelcome?: boolean }) {
  const { t } = useI18n();
  const r = t.ownerApp.reward;
  const id = useId();
  const reward = value.rewardName.trim() || t.defaults.reward;
  const welcomeOn = value.welcomeBonus > 0;
  const set = (patch: Partial<RewardDraft>) => onChange({ ...value, ...patch });

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-ticket-sm shadow-ticket">
        <div className="relative flex flex-col gap-2.5 bg-brand px-4 py-3.5 text-on-brand">
          <TilePattern />
          <div className="relative flex justify-between text-small">
            <span className="opacity-85">{t.settingsExtra.themePreview}</span>
            <b dir="ltr">
              {value.welcomeBonus} / {value.stampsRequired}
            </b>
          </div>
          <StampDots total={value.stampsRequired} have={value.welcomeBonus} highlight={value.welcomeBonus} columns={8} gap="sm" label={t.ds.stampsOf(value.welcomeBonus, value.stampsRequired)} />
        </div>
        <div className="bg-reward px-4 py-2 text-ui text-reward-ink">
          <b>{reward}</b>
          {t.till.rewardAtSuffix(value.stampsRequired)}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={id} className="text-small font-semibold text-muted">
          {r.label}
        </label>
        <input
          id={id}
          value={value.rewardName}
          maxLength={product.reward.maxNameLength}
          placeholder={t.defaults.reward}
          onChange={(e) => set({ rewardName: e.target.value })}
          className="h-button-md rounded-field border-1.5 border-line bg-surface px-4 text-title-3 text-ink outline-none focus:border-brand focus:shadow-field-focus"
        />
        <div className="flex flex-wrap gap-2">
          {r.ideas.map((idea) => (
            <Chip key={idea} selected={value.rewardName === idea} onClick={() => set({ rewardName: idea })}>
              {idea}
            </Chip>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-lg bg-surface py-2.5 pe-2.5 ps-3.5">
        <div className="flex flex-grow flex-col">
          <span className="text-body-base font-semibold">{r.stamps}</span>
          <span className="text-note text-muted">{r.stampsHint}</span>
        </div>
        <Stepper
          value={value.stampsRequired}
          onChange={(n) => set({ stampsRequired: n })}
          min={product.stamps.minRequired}
          max={product.stamps.maxRequired}
          decreaseLabel={t.ds.less}
          increaseLabel={t.ds.more}
        />
      </div>

      {showWelcome && (
        <button
          type="button"
          role="switch"
          aria-checked={welcomeOn}
          onClick={() => set({ welcomeBonus: welcomeOn ? 0 : product.promotions.suggestedWelcomeBonus })}
          className={cx("flex items-center gap-3 rounded-lg bg-surface px-3.5 py-3 text-start text-ink", focusRing)}
        >
          <span className="flex flex-grow flex-col">
            <span className="text-body-base font-semibold">{t.ownerApp.offers.welcomeTitle(welcomeOn ? value.welcomeBonus : product.promotions.suggestedWelcomeBonus)}</span>
            <span className="text-note text-muted">{t.ownerApp.offers.welcomeMeta}</span>
          </span>
          <ToggleTrack checked={welcomeOn} />
        </button>
      )}
    </div>
  );
}
