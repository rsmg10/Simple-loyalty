import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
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
  opacity,
  shadow,
  size,
  spacing,
  tornEdge,
  tornEdgeLarge,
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
      opacity: { ...opacity },
      keyframes: {
        "ink-in": {
          from: { transform: `scale(${motion.stampInkFromScale})`, opacity: `${motion.stampInkFromOpacity}` },
          to: { transform: "scale(1)", opacity: "1" },
        },
        "sheet-in": {
          from: { transform: "translateY(100%)" },
          to: { transform: "translateY(0)" },
        },
        "ticket-in": {
          from: { translate: `0 ${motion.joinTicketFromYPx}px`, rotate: `${motion.joinTicketFromTiltDeg}deg`, opacity: "0.3" },
          to: { translate: "0 0", rotate: `${motion.joinTicketTiltDeg}deg`, opacity: "1" },
        },
        scan: {
          from: { top: motion.scanLineFrom },
          to: { top: motion.scanLineTo },
        },
        tear: {
          from: { translate: `0 ${motion.tearFromYPx}px`, rotate: "0deg" },
          to: { translate: "0 0", rotate: `${motion.rewardStubTiltDeg}deg` },
        },
      },
      animation: {
        "ink-in": `ink-in ${motion.stampInkMs}ms cubic-bezier(0.2, 1.3, 0.4, 1) both`,
        "sheet-in": `sheet-in ${motion.sheetMs}ms cubic-bezier(0.2, 0.8, 0.2, 1) both`,
        "ticket-in": `ticket-in ${motion.joinTicketMs}ms cubic-bezier(0.2, 1.2, 0.4, 1) both`,
        scan: `scan ${motion.scanLineMs}ms ease-in-out infinite alternate`,
        tear: `tear ${motion.tearMs}ms cubic-bezier(0.2, 1.3, 0.4, 1) both`,
      },
      transitionDuration: {
        control: `${motion.controlMs}ms`,
        sheet: `${motion.sheetMs}ms`,
        ink: `${motion.stampInkMs}ms`,
      },
    },
  },
  plugins: [
    // .torn-top: bites out the top edge of the reward stub with a mask, so
    // whatever is behind it shows through (no colour needed).
    plugin(({ addUtilities }) => {
      const mask = ({ tile, depth, bite }: { tile: string; depth: string; bite: string }) =>
        `radial-gradient(circle at calc(${tile} / 2) 0, transparent ${bite}, black calc(${bite} + 0.5px)) 0 0 / ${tile} ${depth} repeat-x, linear-gradient(black, black) 0 ${depth} / 100% 100% no-repeat`;
      const small = mask(tornEdge);
      const large = mask(tornEdgeLarge);
      addUtilities({
        ".torn-top": { "-webkit-mask": small, mask: small },
        ".torn-top-lg": { "-webkit-mask": large, mask: large },
        // Horizontally scrolling chip rows without a visible scrollbar.
        ".no-scrollbar": { "scrollbar-width": "none", "&::-webkit-scrollbar": { display: "none" } },
      });
    }),
  ],
};

export default config;
