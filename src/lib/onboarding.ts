/**
 * The 5-step shop setup (Setup* artboards). Steps 1-4 run on the root
 * domain; finishing step 4 creates the shop, then the shop's own subdomain
 * applies the rest of the draft (colours, reward, staff) and shows step 5.
 * The draft travels in the URL hash, which browsers never send to a server,
 * and is cleared as soon as it's read.
 */

export const SHOP_TYPES = ["cafe", "sweets", "juice", "barber", "food", "other"] as const;
export type ShopType = (typeof SHOP_TYPES)[number];

export const ONBOARDING_STEPS = 5;

export type OnboardingDraft = {
  brandColor: string | null;
  rewardName: string | null;
  stampsRequired: number;
  welcomeBonus: number;
  staff: { name: string; pin: string }[];
};

const HEX = /^#[0-9a-f]{6}$/i;
const PIN = /^\d{4,8}$/;

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(data: string): string {
  const binary = atob(data.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}

export function encodeDraft(draft: OnboardingDraft): string {
  return toBase64Url(JSON.stringify(draft));
}

/** Reads a draft back, dropping anything malformed (null if it isn't a draft at all). */
export function decodeDraft(data: string): OnboardingDraft | null {
  try {
    const raw = JSON.parse(fromBase64Url(data)) as Partial<OnboardingDraft>;
    if (typeof raw !== "object" || raw === null) return null;
    if (typeof raw.stampsRequired !== "number" || !Number.isInteger(raw.stampsRequired)) return null;
    return {
      brandColor: typeof raw.brandColor === "string" && HEX.test(raw.brandColor) ? raw.brandColor : null,
      rewardName: typeof raw.rewardName === "string" && raw.rewardName.trim() ? raw.rewardName.trim() : null,
      stampsRequired: raw.stampsRequired,
      welcomeBonus: typeof raw.welcomeBonus === "number" && Number.isInteger(raw.welcomeBonus) ? raw.welcomeBonus : 0,
      staff: Array.isArray(raw.staff)
        ? raw.staff.filter((s): s is { name: string; pin: string } => typeof s?.name === "string" && s.name.trim() !== "" && typeof s?.pin === "string" && PIN.test(s.pin))
        : [],
    };
  } catch {
    return null;
  }
}

/** Whether a step's "Next" can be pressed. */
export function canContinue(step: number, state: { type: ShopType | null; name: string; slug: string; slugValid: boolean; managerPin: string }): boolean {
  if (step === 1) return state.type !== null;
  if (step === 2) return state.name.trim() !== "" && state.slugValid;
  if (step === 4) return PIN.test(state.managerPin);
  return true;
}
