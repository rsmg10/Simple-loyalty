"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { decodeDraft, type OnboardingDraft } from "@/lib/onboarding";
import { saveShopConfig, useShopConfig } from "@/lib/shop-config";
import { ReadyStep } from "./SetupSteps";

/**
 * Step 5, on the new shop's own address: saves what the owner chose in
 * steps 1-4 (carried in the URL hash), then shows what to do next.
 */
export function OnboardingFinish() {
  const { t } = useI18n();
  const config = useShopConfig();
  const [status, setStatus] = useState<"saving" | "done" | "failed">("saving");
  const [staffCount, setStaffCount] = useState(0);
  const draftRef = useRef<OnboardingDraft | null | undefined>(undefined);

  useEffect(() => {
    if (config.loading || draftRef.current !== undefined) return;
    const draft = decodeDraft(window.location.hash.slice(1));
    draftRef.current = draft;
    // The hash holds staff PINs: drop it from the address bar and history.
    window.history.replaceState(null, "", window.location.pathname);
    if (!draft) {
      setStatus("done");
      return;
    }
    (async () => {
      const saved = await saveShopConfig({
        shopName: config.shopName,
        stampsRequired: draft.stampsRequired,
        rewardName: draft.rewardName,
        brandColor: draft.brandColor,
        welcomeBonus: draft.welcomeBonus,
      });
      let added = 0;
      for (const member of draft.staff) {
        const res = await fetch("/api/shop/staff", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: member.name.trim(), pin: member.pin }),
        }).catch(() => null);
        if (res?.ok) added += 1;
      }
      setStaffCount(added);
      setStatus(saved.ok && added === draft.staff.length ? "done" : "failed");
      // Repaint the page in the new card colour.
      config.reload();
    })();
  }, [config]);

  const reward = config.rewardName ?? t.defaults.reward;
  return (
    <ReadyStep
      shopName={config.shopName}
      summary={t.onboarding.ready.summary(reward, config.stampsRequired, config.welcomeBonus, staffCount)}
      status={config.loading ? "saving" : status}
      onGo={() => {
        window.location.href = "/setup";
      }}
    />
  );
}
