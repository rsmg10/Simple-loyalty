import { IBM_Plex_Mono, IBM_Plex_Sans_Arabic, Readex_Pro } from "next/font/google";

/**
 * Loads the three faces named in `fonts` (src/design/tokens.ts). next/font
 * needs literal options here (it runs at build time), so the variable names
 * and weights repeat `fontFaces` in the tokens; src/design/fonts.test.ts
 * keeps the two in step. The root layout adds `fontVariables` to <html>.
 */
const display = Readex_Pro({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const sans = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const fontVariables = [display.variable, sans.variable, mono.variable].join(" ");
