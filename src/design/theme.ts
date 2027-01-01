import { themeBase, themePresets, type ThemePresetId } from "./tokens";

/**
 * Builds a shop's full colour theme from the two colours an owner picks
 * (brand and accent). Text colours are chosen for contrast, so an owner can
 * pick anything and the card, buttons and rewards stay readable.
 *
 * The result is applied as CSS variables (see toCssVars) that Tailwind's
 * brand-* and reward-* classes read, so every themed screen follows it.
 */

export type ShopTheme = {
  brand: string;
  brandDeep: string;
  brandSoft: string;
  onBrand: string;
  accent: string;
  onAccent: string;
  accentSoft: string;
  accentSoftInk: string;
};

/** Minimum contrast for normal text (WCAG AA). */
export const MIN_TEXT_CONTRAST = 4.5;

const HEX = /^#[0-9a-f]{6}$/i;

export const defaultPreset = themePresets[0];

function parseHex(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hex([r, g, b]: [number, number, number]): string {
  return "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
}

/** Mix `a` towards `b` by `amount` (0 = a, 1 = b). */
export function mix(a: string, b: string, amount: number): string {
  const [ar, ag, ab] = parseHex(a);
  const [br, bg, bb] = parseHex(b);
  return hex([ar + (br - ar) * amount, ag + (bg - ag) * amount, ab + (bb - ab) * amount]);
}

function luminance(color: string): number {
  const [r, g, b] = parseHex(color).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The light or dark text colour that reads best on `background`. */
export function readableOn(background: string): string {
  return contrast(themeBase.light, background) >= contrast(themeBase.dark, background) ? themeBase.light : themeBase.dark;
}

/** Darken `color` until it reaches the minimum text contrast on `background`. */
function darkenUntilReadable(color: string, background: string): string {
  let c = color;
  for (let step = 0; step < 20 && contrast(c, background) < MIN_TEXT_CONTRAST; step++) {
    c = mix(c, themeBase.black, 0.12);
  }
  return c;
}

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX.test(value);
}

/** The full theme for a shop. Null or invalid colours fall back to the default preset. */
export function buildTheme(brand?: string | null, accent?: string | null): ShopTheme {
  const b = isHexColor(brand) ? brand.toUpperCase() : defaultPreset.brand;
  const a = isHexColor(accent) ? accent.toUpperCase() : defaultPreset.accent;
  const accentSoft = mix(a, themeBase.light, 0.82);
  return {
    brand: b,
    brandDeep: mix(b, themeBase.black, 0.3),
    brandSoft: mix(b, themeBase.light, 0.86),
    onBrand: readableOn(b),
    accent: a,
    onAccent: readableOn(a),
    accentSoft,
    accentSoftInk: darkenUntilReadable(mix(a, themeBase.dark, 0.55), accentSoft),
  };
}

/** The preset whose two colours match, if any (so Settings can show it selected). */
export function presetFor(brand?: string | null, accent?: string | null): ThemePresetId | null {
  const b = (brand ?? defaultPreset.brand).toUpperCase();
  const a = (accent ?? defaultPreset.accent).toUpperCase();
  return themePresets.find((p) => p.brand.toUpperCase() === b && p.accent.toUpperCase() === a)?.id ?? null;
}

/** "R G B" channels, the form Tailwind colour variables need. */
export function channels(color: string): string {
  return parseHex(color).join(" ");
}

/** CSS variable names, shared by toCssVars() and tailwind.config.ts. */
export const themeVars = {
  brand: "--color-brand",
  brandDeep: "--color-brand-deep",
  brandSoft: "--color-brand-soft",
  onBrand: "--color-on-brand",
  accent: "--color-reward",
  onAccent: "--color-reward-ink",
  accentSoft: "--color-reward-soft",
  accentSoftInk: "--color-reward-soft-ink",
} as const satisfies Record<keyof ShopTheme, string>;

/** Inline style that applies a theme to everything inside the element. */
export function toCssVars(theme: ShopTheme): Record<string, string> {
  return Object.fromEntries(
    (Object.keys(themeVars) as (keyof ShopTheme)[]).map((key) => [themeVars[key], channels(theme[key])]),
  );
}

/** Applies a theme to the page right away (after an owner saves new colours). */
export function applyTheme(theme: ShopTheme, root: HTMLElement = document.documentElement): void {
  for (const [name, value] of Object.entries(toCssVars(theme))) root.style.setProperty(name, value);
}
