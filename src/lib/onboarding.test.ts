import { describe, expect, it } from "vitest";
import { canContinue, decodeDraft, encodeDraft, type OnboardingDraft } from "./onboarding";

const draft: OnboardingDraft = {
  brandColor: "#8A2E4E",
  rewardName: "قهوة مجانية",
  stampsRequired: 10,
  welcomeBonus: 2,
  staff: [{ name: "أحمد", pin: "4821" }],
};

describe("onboarding draft", () => {
  it("survives the URL hash round trip, Arabic included", () => {
    const encoded = encodeDraft(draft);
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeDraft(encoded)).toEqual(draft);
  });
  it("drops malformed parts", () => {
    const encoded = encodeDraft({ ...draft, brandColor: "red", rewardName: "  ", staff: [{ name: "x", pin: "12" }, { name: "", pin: "1234" }] });
    expect(decodeDraft(encoded)).toEqual({ ...draft, brandColor: null, rewardName: null, staff: [] });
  });
  it("rejects garbage", () => {
    expect(decodeDraft("not-a-draft")).toBeNull();
  });
});

describe("canContinue", () => {
  const base = { type: null, name: "", slug: "", slugValid: false, managerPin: "" };
  it("needs a shop type, then a name and address, then a manager PIN", () => {
    expect(canContinue(1, base)).toBe(false);
    expect(canContinue(1, { ...base, type: "cafe" })).toBe(true);
    expect(canContinue(2, { ...base, name: "Palm", slugValid: true })).toBe(true);
    expect(canContinue(2, { ...base, name: "Palm", slugValid: false })).toBe(false);
    expect(canContinue(3, base)).toBe(true);
    expect(canContinue(4, { ...base, managerPin: "123" })).toBe(false);
    expect(canContinue(4, { ...base, managerPin: "1234" })).toBe(true);
  });
});
