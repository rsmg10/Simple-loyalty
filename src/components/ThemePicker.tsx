"use client";

import { useI18n } from "./I18nProvider";
import { linkButtonClass } from "./ui";
import { buildTheme, defaultPreset, presetFor } from "@/design/theme";
import { themePresets } from "@/design/tokens";

type Props = {
  /** Stored colours; null means the default theme. */
  brandColor: string | null;
  accentColor: string | null;
  onChange: (brandColor: string | null, accentColor: string | null) => void;
};

const PREVIEW_STAMPS = 5;
const PREVIEW_FILLED = 3;

// Owner's colour choice: a preset, or their own two colours. The default
// preset is stored as nulls, so a shop that never touches this follows
// whatever the default becomes later. All colours shown here come from the
// presets or the owner's input; derived ones come from buildTheme().
export default function ThemePicker({ brandColor, accentColor, onChange }: Props) {
  const { t } = useI18n();
  const theme = buildTheme(brandColor, accentColor);
  const selectedPreset = presetFor(brandColor, accentColor);

  function choosePreset(id: string) {
    const preset = themePresets.find((p) => p.id === id);
    if (!preset) return;
    if (preset.id === defaultPreset.id) onChange(null, null);
    else onChange(preset.brand, preset.accent);
  }

  return (
    <fieldset className="flex flex-col gap-sm">
      <legend className="text-title-sm font-semibold text-ink">{t.settingsExtra.theme}</legend>
      <p className="text-caption text-muted">{t.settingsExtra.themeHint}</p>

      <div className="grid grid-cols-2 gap-xs sm:grid-cols-3">
        {themePresets.map((preset) => {
          const selected = selectedPreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => choosePreset(preset.id)}
              aria-pressed={selected}
              className={`flex min-h-touch items-center gap-xs rounded-md border bg-surface px-sm py-xs text-start ${
                selected ? "border-ink ring-2 ring-ink" : "border-line"
              }`}
            >
              <span className="flex shrink-0" aria-hidden="true">
                <span className="h-6 w-6 rounded-full" style={{ backgroundColor: preset.brand }} />
                <span className="-ms-xs h-6 w-6 rounded-full ring-2 ring-surface" style={{ backgroundColor: preset.accent }} />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-caption font-semibold text-ink">{t.settingsExtra.themes[preset.id]}</span>
                {preset.id === defaultPreset.id && <span className="text-caption text-muted">{t.settingsExtra.defaultTag}</span>}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-xs rounded-md border border-line bg-surface p-sm">
        <span className="text-caption font-semibold text-ink">{t.settingsExtra.customTheme}</span>
        <div className="grid grid-cols-2 gap-sm">
          <label className="flex min-h-touch items-center gap-xs text-caption text-ink">
            <input
              type="color"
              value={theme.brand.toLowerCase()}
              onChange={(e) => onChange(e.target.value, accentColor ?? theme.accent)}
              className="h-10 w-12 cursor-pointer rounded-sm border border-line bg-surface"
            />
            {t.settingsExtra.cardColour}
          </label>
          <label className="flex min-h-touch items-center gap-xs text-caption text-ink">
            <input
              type="color"
              value={theme.accent.toLowerCase()}
              onChange={(e) => onChange(brandColor ?? theme.brand, e.target.value)}
              className="h-10 w-12 cursor-pointer rounded-sm border border-line bg-surface"
            />
            {t.settingsExtra.rewardColour}
          </label>
        </div>
        {(brandColor !== null || accentColor !== null) && (
          <button type="button" onClick={() => onChange(null, null)} className={`${linkButtonClass} self-start`}>
            {t.settingsExtra.themeReset}
          </button>
        )}
      </div>

      <div aria-label={t.settingsExtra.themePreview} className="overflow-hidden rounded-lg shadow-ticket">
        <div className="flex items-center justify-between gap-sm p-md" style={{ backgroundColor: theme.brand, color: theme.onBrand }}>
          <span className="text-caption font-semibold">{t.settingsExtra.themePreview}</span>
          <span className="flex gap-xxs" aria-hidden="true">
            {Array.from({ length: PREVIEW_STAMPS }, (_, i) => (
              <span
                key={i}
                className="h-6 w-6 rounded-full border-2 border-dashed"
                style={
                  i < PREVIEW_FILLED
                    ? { backgroundColor: theme.accent, borderColor: theme.accent }
                    : { borderColor: theme.onBrand, opacity: 0.5 }
                }
              />
            ))}
          </span>
        </div>
        <div className="px-md py-xs text-caption font-semibold" style={{ backgroundColor: theme.accent, color: theme.onAccent }}>
          {t.settingsExtra.rewardName}
        </div>
      </div>
    </fieldset>
  );
}
