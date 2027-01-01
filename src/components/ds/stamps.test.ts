import { describe, expect, it } from "vitest";
import { shopInitial, stampRotation, stampStates, STAMP_ROTATIONS } from "./stamps";

describe("shopInitial", () => {
  it("takes the first letter, skipping the Arabic article", () => {
    expect(shopInitial("مقهى النخلة")).toBe("ن");
    expect(shopInitial("مقهى")).toBe("م");
    expect(shopInitial("النخلة")).toBe("ن");
  });
  it("uppercases Latin names and skips leading symbols", () => {
    expect(shopInitial("  palm café")).toBe("P");
    expect(shopInitial("Café Nakhla")).toBe("N");
    expect(shopInitial("«Nakhla»")).toBe("N");
  });
  it("keeps a two-letter name that starts with ال", () => {
    expect(shopInitial("ال")).toBe("ا");
  });
  it("returns an empty string for an empty name", () => {
    expect(shopInitial("   ")).toBe("");
  });
});

describe("stampRotation", () => {
  it("cycles through the canvas angles", () => {
    expect(stampRotation(0)).toBe(STAMP_ROTATIONS[0]);
    expect(stampRotation(STAMP_ROTATIONS.length + 1)).toBe(STAMP_ROTATIONS[1]);
    expect(stampRotation(-1)).toBe(STAMP_ROTATIONS[STAMP_ROTATIONS.length - 1]);
  });
});

describe("stampStates", () => {
  it("marks stamps on, then empty", () => {
    expect(stampStates(4, 2)).toEqual(["on", "on", "empty", "empty"]);
  });
  it("marks the newest stamps as new", () => {
    expect(stampStates(4, 3, { fresh: 1 })).toEqual(["on", "on", "new", "empty"]);
  });
  it("previews stamps being added without passing the total", () => {
    expect(stampStates(5, 3, { adding: 4 })).toEqual(["on", "on", "on", "pending", "pending"]);
  });
  it("clamps out-of-range counts", () => {
    expect(stampStates(3, 9)).toEqual(["on", "on", "on"]);
    expect(stampStates(2, -1)).toEqual(["empty", "empty"]);
  });
});
