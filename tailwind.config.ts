import type { Config } from "tailwindcss";
import { buildTheme, channels, themeVars, type ShopTheme } from "./src/design/theme";
import {
  borderWidth,
  colors,
  controlHeight,
  fonts,
  fontSize,
  letterSpacing,
  radius,
  motion,
  shadow,
  size,
  spacing,
} from "./src/design/tokens";

// The theme is generated from src/design/tokens.ts. Do not add values here:
// add them to the tokens file so screens, emails, wallet passes and the
// Design canvas all share one definition.

// Colours an owner can change (Settings > Theme) read CSS variables that the
// root layout sets per shop (src/design/theme.ts). The default theme is the
// fallback, so a page without a shop still renders in Palm night.
const defaults = buildTheme(null, null);
const themed = (key: keyof ShopTheme) => `rgb(var(${themeVars[key]}, ${channels(defaults[key])}) / <alpha-value>)`;

const themedColors = {
  brand: themed("brand"),
  "brand-deep": themed("brandDeep"),
  "brand-soft": themed("brandSoft"),
  "on-brand": themed("onBrand"),
  reward: themed("accent"),
  "reward-ink": themed("onAccent"),
  "reward-soft": themed("accentSoft"),
  "reward-soft-ink": themed("accentSoftInk"),
  // Legacy aliases of the themed roles.
  primary: themed("brand"),
  "on-primary": themed("onBrand"),
  "brand-ochre": themed("accent"),
};

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: { ...colors, ...themedColors },
      fontFamily: {
        sans: [...fonts.sans],
        display: [...fonts.display],
        mono: [...fonts.mono],
      },
      fontSize: fontSize as unknown as Record<string, [string, { lineHeight: string }]>,
      borderRadius: { ...radius },
      spacing: { ...spacing },
      letterSpacing: { ...letterSpacing },
      boxShadow: { ...shadow },
      minHeight: { ...controlHeight, ...size },
      height: { ...controlHeight, ...size },
      width: { ...size },
      maxWidth: { ...size },
      minWidth: { ...controlHeight, ...size },
      size: { ...controlHeight, ...size },
      borderWidth: { ...borderWidth },
      keyframes: {
        "ink-in": {
          from: { transform: `scale(${motion.stampInkFromScale})`, opacity: `${motion.stampInkFromOpacity}` },
          to: { transform: "scale(1)", opacity: "1" },
        },
        "sheet-in": {
          from: { transform: "translateY(100%)" },
          to: { transform: "translateY(0)" },
        },
      },
      animation: {
        "ink-in": `ink-in ${motion.stampInkMs}ms cubic-bezier(0.2, 1.3, 0.4, 1) both`,
        "sheet-in": `sheet-in ${motion.sheetMs}ms cubic-bezier(0.2, 0.8, 0.2, 1) both`,
      },
      transitionDuration: {
        control: `${motion.controlMs}ms`,
        sheet: `${motion.sheetMs}ms`,
        ink: `${motion.stampInkMs}ms`,
      },
    },
  },
  plugins: [],
};

export default config;
