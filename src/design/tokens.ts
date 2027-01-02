/**
 * DESIGN TOKENS: the single source of truth for every visual decision.
 *
 * Every colour, font, type size, radius, spacing step and animation timing
 * the app uses is defined here and nowhere else. Tailwind's theme is built
 * from this file (tailwind.config.ts), and the few places that need a raw
 * value outside CSS classes (QR codes, the web manifest, wallet passes,
 * confetti, SVG strokes) import it from here too.
 *
 * Rules:
 *  - Never write a colour literal (#hex, rgb(), hsl()) in a component, page,
 *    route or lib file. Add or reuse a token here instead.
 *    src/design/no-hardcoded-design.test.ts fails the test run if one appears.
 *  - Name tokens by role (brand, reward, ink, surface…), not by hue, so a
 *    rebrand is a change of values in this file only.
 *  - The Design canvas page "Design system" mirrors these values. When you
 *    change one here, change it there too (and the other way round).
 *
 * Product rules (stamp counts, limits, prices, time windows) are not design
 * tokens: they live in src/config/product.ts. Words live in
 * src/lib/i18n/messages.ts.
 */

// ---------------------------------------------------------------------------
// Colour
// ---------------------------------------------------------------------------

/** Raw palette. Components use `colors` (roles) below, never this directly. */
const palette = {
  // Palm night: near-black olive with date gold. Chosen after comparing the
  // market: green is Starbucks and Careem, orange/yellow are delivery apps,
  // purple/pink is Loopy Loyalty. See the canvas "Design system" page.
  palm: "#1F2A22",
  palmDeep: "#141B16",
  palmSoft: "#E1E5DE",
  gold: "#E0A43A",
  goldInk: "#241500",
  goldSoft: "#F8ECD4",
  goldSoftInk: "#5C3D00",
  ink: "#1A221C",
  inkRaised: "#2A362D",
  stoneText: "#3F483F",
  stoneMuted: "#545D52",
  stoneSubtle: "#9AA396",
  stone: "#EEEFEA",
  white: "#FFFFFF",
  stoneMist: "#F1F3EE",
  line: "#DCDFD6",
  lineStrong: "#B9BFB2",
  nightText: "#C5CCC2",
  nightMuted: "#A3AD9F",
  nightDeep: "#0E130F",
  sea: "#1F6F86",
  seaSoft: "#DCEEF2",
  red: "#B42318",
  // Colours used by the shop theme presets (see themePresets).
  emerald: "#0F7A5A",
  wine: "#8A2E4E",
  rust: "#A3461B",
  espresso: "#2F2A26",
  cobalt: "#2348C9",
  // Preset-only colours (see themePresets).
  saffron: "#F4B321",
  oliveGrove: "#33563A",
  dateAmber: "#D08A2E",
  seaTeal: "#0E6B6B",
  coral: "#F27A5E",
  indigo: "#2E3A8C",
  dateGold: "#D9962E",
  black: "#000000",
} as const;

/** Colours by role. These names are the Tailwind colour classes. */
export const colors = {
  // Brand and reward
  brand: palette.palm,
  "brand-deep": palette.palmDeep,
  "brand-soft": palette.palmSoft,
  "on-brand": palette.white,
  reward: palette.gold,
  "reward-ink": palette.goldInk,
  "reward-soft": palette.goldSoft,
  "reward-soft-ink": palette.goldSoftInk,

  // Text
  ink: palette.ink,
  body: palette.stoneText,
  muted: palette.stoneMuted,
  subtle: palette.stoneSubtle,

  // Surfaces and lines
  canvas: palette.stone,
  surface: palette.white,
  /** A picked option in a list of choices (save sheet). */
  "surface-selected": palette.stoneMist,
  line: palette.line,
  "line-strong": palette.lineStrong,
  night: palette.palm,
  "night-raised": palette.inkRaised,
  "night-text": palette.nightText,
  "on-night": palette.white,
  /** Secondary text on dark screens (staff till). */
  "night-muted": palette.nightMuted,
  /** The camera window on the staff till. */
  "night-deep": palette.nightDeep,

  // Meaning
  success: palette.sea,
  "on-success": palette.white,
  "success-soft": palette.seaSoft,
  error: palette.red,

  // Legacy names still used by screens built before the redesign. They point
  // at the new roles, so those screens already follow the new palette.
  // Remove each one when the last screen using it is rebuilt.
  primary: palette.palm,
  "on-primary": palette.white,
  hairline: palette.line,
} as const;

/**
 * Shop themes. An owner picks one of these in Settings, or sets their own two
 * colours. `brand` colours the card and main buttons; `accent` colours the
 * stamps, reward stub and the till button. Everything else a screen needs
 * (text on those colours, soft tints, a deeper shade) is derived from the two
 * in src/design/theme.ts, with contrast checked, so any pick stays readable.
 * The first preset is the default. Names shown to owners are in the i18n
 * messages under settingsExtra.themes.
 */
export const themePresets = [
  { id: "palmNight", brand: palette.palm, accent: palette.gold },
  { id: "oliveGrove", brand: palette.oliveGrove, accent: palette.dateAmber },
  { id: "medinaCobalt", brand: palette.cobalt, accent: palette.saffron },
  { id: "seaTeal", brand: palette.seaTeal, accent: palette.coral },
  { id: "indigoDate", brand: palette.indigo, accent: palette.dateGold },
  { id: "wine", brand: palette.wine, accent: palette.gold },
] as const;

export type ThemePresetId = (typeof themePresets)[number]["id"];

/**
 * Card colours offered in the setup's brand step (SetupBrand artboard). Names
 * are in the i18n messages under onboarding.swatches.
 */
export const cardColorSwatches = [
  { id: "palm", color: palette.palm },
  { id: "emerald", color: palette.emerald },
  { id: "wine", color: palette.wine },
  { id: "rust", color: palette.rust },
  { id: "espresso", color: palette.espresso },
  { id: "cobalt", color: palette.cobalt },
] as const;

/** Colours the theme builder mixes with and falls back to for text. */
export const themeBase = {
  light: palette.white,
  dark: palette.ink,
  black: palette.black,
} as const;

export const defaultBrandColor = palette.palm;

/** Colours for places that take raw values instead of CSS classes. */
export const rawColors = {
  /** Browser UI bar and installed-app splash (layout + web manifest). */
  themeColor: palette.palm,
  appBackground: palette.stone,
  /** QR codes: dark modules on a light ground, for reliable scanning. */
  qrForeground: palette.ink,
  qrBackground: palette.white,
  /** Wallet pass colours (Google and Apple Wallet). */
  walletPassBackground: palette.palm,
  walletPassForeground: palette.white,
  /** Strokes drawn on the staff screen's stamp illustration. */
  strokeOnDark: palette.white,
  strokeOnLight: palette.ink,
  /** Reward celebration confetti. */
  confetti: [palette.gold, palette.palm, palette.sea, palette.wine, palette.palmSoft, palette.goldSoft],
} as const;

/** "#1F2A22" -> "rgb(31, 42, 34)", for APIs that take rgb() strings (Apple Wallet). */
export function toRgbString(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}

// ---------------------------------------------------------------------------
// Type
// ---------------------------------------------------------------------------

const systemSans = ["-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "Noto Sans Arabic", "Tahoma", "sans-serif"];

/**
 * Font families. The named faces (Readex Pro, IBM Plex) are the redesign's
 * faces; until they are loaded (next/font), the system fallbacks render.
 */
export const fonts = {
  display: ["var(--font-display)", "Readex Pro", ...systemSans],
  sans: ["var(--font-sans)", "IBM Plex Sans Arabic", "Inter", ...systemSans],
  mono: ["var(--font-mono)", "IBM Plex Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
} as const;

/**
 * The CSS variables next/font sets for each face (src/design/fonts.ts loads
 * them and the root layout puts the classes on <html>). The weights are the
 * ones the Design canvas uses.
 */
export const fontFaces = {
  display: { variable: "--font-display", weights: ["400", "500", "600", "700"] },
  sans: { variable: "--font-sans", weights: ["400", "500", "600", "700"] },
  mono: { variable: "--font-mono", weights: ["500", "600"] },
} as const;

/** Type scale: [size, { lineHeight }]. These names are the text-* classes. */
export const fontSize = {
  // Redesign scale (see the Design system canvas page).
  display: ["34px", { lineHeight: "1.15" }],
  "title-1": ["28px", { lineHeight: "1.2" }],
  "title-2": ["22px", { lineHeight: "1.25" }],
  "title-3": ["17px", { lineHeight: "1.35" }],
  "body-base": ["15px", { lineHeight: "1.55" }],
  small: ["13px", { lineHeight: "1.5" }],
  micro: ["11px", { lineHeight: "1.4" }],
  code: ["22px", { lineHeight: "1.2" }],
  // Steps the canvas artboards use between the named sizes above.
  note: ["12px", { lineHeight: "1.4" }],
  ui: ["14px", { lineHeight: "1.4" }],
  lead: ["16px", { lineHeight: "1.4" }],
  "button-lg": ["18px", { lineHeight: "1.2" }],
  till: ["23px", { lineHeight: "1.2" }],
  "count-sm": ["26px", { lineHeight: "1.1" }],
  "code-lg": ["26px", { lineHeight: "1.2" }],
  count: ["36px", { lineHeight: "1" }],
  /** Stamp counts on the till: phone ticket, tablet ticket and stepper. */
  "count-till": ["30px", { lineHeight: "1" }],
  "count-md": ["32px", { lineHeight: "1" }],
  hero: ["56px", { lineHeight: "0.95" }],
  /** The owner's "came back" number. */
  "hero-md": ["52px", { lineHeight: "1" }],
  "sheet-title": ["20px", { lineHeight: "1.25" }],
  /** Main card title on the Offers tab. */
  "offer-title": ["19px", { lineHeight: "1.3" }],
  /** "Next customer" on the staff till. */
  "button-xl": ["21px", { lineHeight: "1.2" }],
  /** Reward screen heading. */
  celebrate: ["34px", { lineHeight: "1.12" }],
  /** Join screen heading. */
  "title-xl": ["30px", { lineHeight: "1.15" }],
  /** Reward name on the torn stub, save sheet title. */
  "reward-title": ["24px", { lineHeight: "1.15" }],
  /** Phone number field. */
  phone: ["19px", { lineHeight: "1.2" }],
  /** The − and + on steppers. */
  "stepper-glyph": ["24px", { lineHeight: "1" }],
  "stepper-glyph-lg": ["30px", { lineHeight: "1" }],

  // Scale used by screens built before the redesign.
  "display-xl": ["72px", { lineHeight: "1.0" }],
  "display-lg": ["56px", { lineHeight: "1.05" }],
  "display-md": ["40px", { lineHeight: "1.1" }],
  "display-sm": ["32px", { lineHeight: "1.15" }],
  "title-lg": ["24px", { lineHeight: "1.3" }],
  "title-md": ["18px", { lineHeight: "1.4" }],
  "title-sm": ["16px", { lineHeight: "1.4" }],
  "body-md": ["16px", { lineHeight: "1.55" }],
  "body-sm": ["14px", { lineHeight: "1.55" }],
  caption: ["13px", { lineHeight: "1.4" }],
  "caption-uppercase": ["12px", { lineHeight: "1.4" }],
  button: ["14px", { lineHeight: "1.0" }],
  "nav-link": ["14px", { lineHeight: "1.4" }],
} as const;

export const letterSpacing = {
  "display-xl": "-2.5px",
  "display-lg": "-2px",
  "display-md": "-1px",
  "display-sm": "-0.5px",
  "title-lg": "-0.3px",
  "caption-uppercase": "1.5px",
  /** Card codes and PINs (numbers read aloud). */
  code: "0.12em",
  /** Phone number field. */
  phone: "0.06em",
  /** Digits typed on the till keypad. */
  keypad: "0.3em",
  /** Small label on the ticket ("Stamp card"). */
  eyebrow: "0.04em",
} as const;

// ---------------------------------------------------------------------------
// Shape, space, elevation, size
// ---------------------------------------------------------------------------

export const radius = {
  xs: "6px",
  sm: "10px",
  md: "14px",
  lg: "18px",
  xl: "24px",
  sheet: "30px",
  pill: "9999px",
  // Radii the canvas uses for specific parts.
  /** Selected tab inside a segmented control. */
  segment: "9px",
  /** Stepper buttons, segmented track, small square icon buttons. */
  control: "12px",
  /** Fields and 52px buttons. */
  field: "16px",
  /** Grouped list panels, the small ticket. */
  panel: "20px",
  /** Compact ticket and the till button. */
  "ticket-sm": "22px",
  /** The card-home ticket. */
  ticket: "26px",
  /** Colour swatch in the card colours editor. */
  swatch: "8px",
  /** Thin bars: progress steps, sheet handle. */
  bar: "5px",
} as const;

export const spacing = {
  xxs: "4px",
  xs: "8px",
  sm: "12px",
  md: "16px",
  ml: "20px",
  lg: "24px",
  xl: "32px",
  xxl: "48px",
  section: "96px",
  // Quarter steps of Tailwind's 4px-per-unit numeric scale (p-1 = 4px,
  // p-1.5 = 6px…) that the canvas uses and Tailwind does not have.
  "0.75": "3px",
  "1.25": "5px",
  "1.75": "7px",
  "4.5": "18px",
  "7.5": "30px",
  /** Top padding of owner and staff screens. */
  "13": "52px",
  /** "Next customer" button height. */
  "18": "72px",
  /** Where the scan frame sits inside the camera window. */
  "scan-x": "96px",
  "scan-top": "34px",
  "5.5": "22px",
  "6.5": "26px",
} as const;

export const shadow = {
  /** Card-home ticket. */
  "ticket-lg": "0 24px 40px -24px rgb(26 34 28 / 0.55)",
  /** Ticket previews (setup, editors). */
  ticket: "0 20px 34px -22px rgb(26 34 28 / 0.55)",
  /** Compact ticket on the staff screen. */
  "ticket-sm": "0 18px 30px -22px rgb(26 34 28 / 0.5)",
  /** The tilted new card on the join screen. */
  "ticket-join": "0 26px 40px -22px rgb(26 34 28 / 0.6)",
  /** The torn-off reward stub. */
  stub: "0 24px 40px -20px rgb(0 0 0 / 0.55)",
  /** Glow of the camera scan line; the colour comes from a shadow-{colour} class. */
  glow: "0 0 12px 0 rgb(0 0 0)",
  /** Focus halo around the active phone field. */
  "field-focus": "0 0 0 4px rgb(31 42 34 / 0.12)",
  sheet: "0 -12px 30px -20px rgb(26 34 28 / 0.35)",
  /** Hairline around a colour swatch. */
  swatch: "inset 0 0 0 1px rgb(0 0 0 / 0.12)",
  /** The gold till button. */
  till: "0 14px 24px -14px rgb(122 78 0 / 0.6)",
  /** The round knob of a toggle. */
  knob: "0 1px 3px rgb(0 0 0 / 0.3)",
} as const;

/** Opacities of the tile pattern over brand panels. */
export const opacity = {
  pattern: "0.13",
  "pattern-faint": "0.08",
} as const;

/** Border widths beyond Tailwind's 1, 2, 4 and 8px. */
export const borderWidth = {
  /** Fields, the pending-stamp ring on small stamps. */
  "1.5": "1.5px",
  /** White ring around a colour swatch button. */
  "3": "3px",
  /** The picked radio in the save sheet. */
  "7": "7px",
} as const;

/** Heights for touch controls. Nothing tappable is smaller than `touch`. */
export const controlHeight = {
  touch: "44px",
  field: "52px",
  button: "58px",
  till: "84px",
} as const;

/**
 * Fixed sizes of component parts, from the canvas. Usable as w-*, h-*,
 * size-*, min-w-* and min-h-* classes.
 */
export const size = {
  /** Thin progress bars (setup steps). */
  "progress": "5px",
  /** Sheet grab handle. */
  "handle-w": "40px",
  "handle-h": "5px",
  /** Status stripe at the start of a list row. */
  "stripe-w": "6px",
  "stripe-h": "34px",
  /** Round notch cut into each side of the ticket's perforation. */
  notch: "22px",
  /** Smaller notch on the join screen's ticket. */
  "notch-sm": "18px",
  /** Toggle track and knob. */
  "toggle-w": "52px",
  "toggle-h": "32px",
  knob: "26px",
  /** Chips and segmented tabs (the 44px hit area extends past them). */
  chip: "36px",
  /** Stepper buttons: small (forms) and large (till). */
  stepper: "46px",
  "stepper-lg": "60px",
  /** Bottom navigation item and icon. */
  "nav-item": "48px",
  "nav-icon": "24px",
  /** Shop initial avatar on the card home. */
  avatar: "42px",
  /** Minimum width of a stepper's value. */
  "stepper-value": "36px",
  /** QR codes: card code panel, reward stub. */
  "qr-card": "118px",
  "qr-reward": "78px",
  /** Staff till (phone): camera window, keypad keys, lookup field. */
  camera: "250px",
  key: "52px",
  lookup: "56px",
  "scan-corner": "30px",
  /** Staff till (tablet): bigger keys and field, the tall stamp button, the keypad column. */
  "key-lg": "66px",
  "lookup-lg": "62px",
  "till-lg": "96px",
  "stepper-md": "56px",
  /** Secondary buttons and fields on setup and staff screens. */
  "button-md": "54px",
  "till-keypad": "380px",
  /** Settings list row, customer row, search field. */
  row: "54px",
  "row-lg": "66px",
  /** Offer row. */
  "row-xl": "70px",
  /** Shop hub row and its icon tile. */
  "row-hub": "62px",
  /** Shop type tile and the empty logo circle in setup. */
  "type-tile": "124px",
  "logo-drop": "52px",
  /** Staff row in setup. */
  "row-staff": "60px",
  "hub-icon": "38px",
  /** History row in the customer detail. */
  "row-md": "50px",
  search: "50px",
  /** "3 more for a free cappuccino" beside the card's count. */
  "reward-copy": "9em",
  /** Widest a phone-layout column (sheets, customer screens) grows. */
  phone: "430px",
} as const;

// ---------------------------------------------------------------------------
// Motion (milliseconds). Every animation stops under prefers-reduced-motion.
// ---------------------------------------------------------------------------

export const motion = {
  stampInkMs: 450,
  /** Toggle knob, segmented tab and sheet transitions. */
  controlMs: 180,
  sheetMs: 260,
  /** Stamp ink-in: starts this much larger and this faint, then settles. */
  stampInkFromScale: 1.6,
  stampInkFromOpacity: 0.2,
  /** Join screen: the new card drops in tilted, then its welcome stamps ink in one by one. */
  joinTicketMs: 700,
  joinTicketTiltDeg: -2,
  joinTicketFromTiltDeg: -6,
  joinTicketFromYPx: 30,
  joinStampDelayMs: 500,
  joinStampStaggerMs: 250,
  /** Reward screen: the stub tears off and hangs at an angle. */
  tearMs: 800,
  rewardStubTiltDeg: -4,
  tearFromYPx: -24,
  /** The till camera's scan line sweeps between these heights, back and forth. */
  scanLineMs: 2200,
  scanLineFrom: "18%",
  scanLineTo: "78%",
  celebrationMs: 2200,
  copiedFeedbackMs: 2000,
  confettiParticles: 14,
} as const;

/** The bitten edge along the top of the torn reward stub (customer) and the served-reward panel (staff). */
export const tornEdge = {
  tile: "14px",
  depth: "8px",
  bite: "5px",
} as const;

export const tornEdgeLarge = {
  tile: "16px",
  depth: "10px",
  bite: "6px",
} as const;

/** Layout switches. */
export const layout = {
  /** From this width the staff till shows the counter-tablet layout. */
  tabletMinWidthPx: 1024,
} as const;
