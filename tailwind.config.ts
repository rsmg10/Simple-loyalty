import type { Config } from "tailwindcss";
import {
  colors,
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
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: { ...colors },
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
    },
  },
  plugins: [],
};

export default config;
