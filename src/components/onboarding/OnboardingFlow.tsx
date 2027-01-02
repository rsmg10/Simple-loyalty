"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import type { RewardDraft } from "@/components/owner/RewardForm";
import { product } from "@/config/product";
import { canContinue, encodeDraft, type ShopType } from "@/lib/onboarding";
import { randomPin } from "@/lib/owner-offers";
import { isValidSlug, slugify } from "@/lib/tenant";
import { BrandStep, RewardStep, StaffStep, TypeStep, type StaffDraft } from "./SetupSteps";

const STAFF_PIN_LENGTH = 4;

/**
 * Steps 1-4 of the shop setup, on the root domain. Finishing creates the
 * shop, then continues on its own address, where /setup/welcome saves the
 * rest of the draft and shows step 5.
 */
export function OnboardingFlow({ rootDomain }: { rootDomain: string }) {
  const { t, locale } = useI18n();
  const [step, setStep] = useState(1);
  const [type, setType] = useState<ShopType | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [editingSlug, setEditingSlug] = useState(false);
  const [slugError, setSlugError] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [reward, setReward] = useState<RewardDraft>({ rewardName: "", stampsRequired: product.stamps.defaultRequired, welcomeBonus: product.promotions.suggestedWelcomeBonus });
  const [managerPin, setManagerPin] = useState("");
  const [staff, setStaff] = useState<StaffDraft[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const slugValid = isValidSlug(slug);
  const state = { type, name, slug, slugValid, managerPin };
  const rewardShown = reward.rewardName.trim() || t.defaults.reward;

  function pickType(next: ShopType) {
    setType(next);
    const rewards: Partial<Record<ShopType, string>> = t.onboarding.type.rewards;
    setReward((r) => ({ ...r, rewardName: rewards[next] ?? "" }));
  }

  function changeName(value: string) {
    setName(value);
    if (!slugTouched) {
      const suggested = slugify(value);
      setSlug(suggested);
      // Arabic names have no Latin letters to build an address from: ask for one.
      if (!suggested && value.trim()) setEditingSlug(true);
    }
  }

  async function finish(staffList: StaffDraft[]) {
    if (!canContinue(4, state)) return;
    setBusy(true);
    setError(null);
    const res = await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shopName: name.trim(), slug, staffPin: managerPin }),
    }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as { redirectUrl?: string; error?: string } | null;
    if (res?.ok && data?.redirectUrl) {
      const draft = encodeDraft({
        brandColor: color,
        rewardName: reward.rewardName.trim() || null,
        stampsRequired: reward.stampsRequired,
        welcomeBonus: reward.welcomeBonus,
        staff: staffList.filter((s) => s.name.trim()),
      });
      window.location.href = `${data.redirectUrl}/welcome#${draft}`;
      return;
    }
    setBusy(false);
    if (res?.status === 409 && data?.redirectUrl) {
      window.location.href = data.redirectUrl; // already has a shop
      return;
    }
    if (res?.status === 409) {
      // The address is taken: back to step 2 with the address field open.
      setSlugError(locale === "en" && data?.error ? data.error : t.ownerAuth.somethingWrong);
      setEditingSlug(true);
      setStep(2);
      return;
    }
    setError(locale === "en" && data?.error ? data.error : t.ownerAuth.somethingWrong);
  }

  if (step === 1) return <TypeStep value={type} onChange={pickType} onNext={() => setStep(2)} />;
  if (step === 2)
    return (
      <BrandStep
        name={name}
        onName={changeName}
        slug={slug}
        onSlug={(v) => {
          setSlugTouched(true);
          setSlugError(null);
          setSlug(v);
        }}
        slugValid={slugValid}
        slugError={slugError ?? (slug && !slugValid ? t.onboarding.brand.slugHint : null)}
        editingSlug={editingSlug}
        onEditSlug={() => setEditingSlug(true)}
        rootDomain={rootDomain}
        color={color}
        onColor={setColor}
        reward={rewardShown}
        stampsRequired={reward.stampsRequired}
        welcomeBonus={reward.welcomeBonus}
        onBack={() => setStep(1)}
        onNext={() => setStep(3)}
      />
    );
  if (step === 3) return <RewardStep value={reward} onChange={setReward} onBack={() => setStep(2)} onNext={() => setStep(4)} />;
  return (
    <StaffStep
      managerPin={managerPin}
      onManagerPin={setManagerPin}
      staff={staff}
      onStaff={setStaff}
      onAddStaff={() => setStaff((list) => [...list, { name: "", pin: randomPin(STAFF_PIN_LENGTH) }])}
      shopName={name.trim()}
      busy={busy}
      error={error}
      onBack={() => setStep(3)}
      onNext={() => finish(staff)}
    />
  );
}
