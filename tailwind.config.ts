import type { Config } from "tailwindcss";
import { buildTheme, channels, themeVars, type ShopTheme } from "./src/design/theme";
import {
  colors,
  controlHeight,
  fonts,
  fontSize,
  letterSpacing,
  radius,
  shadow,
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
      minHeight: { ...controlHeight },
      height: { ...controlHeight },
    },
  },
  plugins: [],
};

export default config;
