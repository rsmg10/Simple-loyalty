import { describe, expect, it } from "vitest";
import { MIN_TEXT_CONTRAST, buildTheme, channels, contrast, presetFor, toCssVars } from "./theme";
import { themePresets } from "./tokens";

describe("buildTheme", () => {
  it("uses the default preset when the shop has no colours", () => {
    const theme = buildTheme(null, null);
    expect(theme.brand).toBe(themePresets[0].brand.toUpperCase());
    expect(theme.accent).toBe(themePresets[0].accent.toUpperCase());
  });

  it("ignores invalid colours", () => {
    expect(buildTheme("red", "#12")).toEqual(buildTheme(null, null));
  });

  it.each([
    ["very dark", "#0A0A0A", "#F0C000"],
    ["very light", "#F5F5DC", "#FFFF66"],
    ["mid tones", "#7A7A7A", "#4A90E2"],
    ...themePresets.map((p) => [p.id, p.brand, p.accent] as [string, string, string]),
  ])("keeps text readable on %s colours", (_name, brand, accent) => {
    const t = buildTheme(brand, accent);
    expect(contrast(t.onBrand, t.brand)).toBeGreaterThanOrEqual(3);
    expect(contrast(t.onAccent, t.accent)).toBeGreaterThanOrEqual(3);
    expect(contrast(t.accentSoftInk, t.accentSoft)).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  });

  it("puts dark text on a light brand and light text on a dark one", () => {
    expect(buildTheme("#F5F5DC", null).onBrand).not.toBe(buildTheme("#101010", null).onBrand);
  });
});

describe("presetFor", () => {
  it("recognises presets, including the default when nothing is stored", () => {
    expect(presetFor(null, null)).toBe(themePresets[0].id);
    expect(presetFor(themePresets[2].brand.toLowerCase(), themePresets[2].accent)).toBe(themePresets[2].id);
    expect(presetFor("#123456", "#654321")).toBeNull();
  });
});

describe("toCssVars", () => {
  it("writes RGB channels for every themed colour", () => {
    const vars = toCssVars(buildTheme(null, null));
    expect(vars["--color-brand"]).toBe(channels(themePresets[0].brand));
    expect(Object.keys(vars)).toHaveLength(8);
  });
});
