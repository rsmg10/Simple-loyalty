"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { Button } from "@/components/ds";
import { CustomerApp } from "@/components/customer/CustomerApp";
import { markRedemptionsSeen, removeCardPhone, setCardPhone, useOwnCard, type CardRecord } from "@/lib/card-store";
import { useShopConfig } from "@/lib/shop-config";
import { motion } from "@/design/tokens";

export default function Home() {
  const { t } = useI18n();
  const config = useShopConfig();
  const { cardId, card, loadError, retry } = useOwnCard({
    confirmReplace: () => window.confirm(t.card.replaceConfirm),
  });
  // Saving or removing the phone returns the updated card before the next poll.
  const [override, setOverride] = useState<CardRecord | null>(null);
  const [justRedeemed, setJustRedeemed] = useState(false);
  const current = override && card && override.id === card.id ? { ...card, phoneHint: override.phoneHint } : card;

  useEffect(() => {
    if (!cardId || !card) return;
    // Compared with a value kept server-side, so the celebration still shows
    // after a cold reload (the phone was locked when staff served it).
    if (card.redemptions > card.lastSeenRedemptions) {
      setJustRedeemed(true);
      markRedemptionsSeen(cardId);
      const timeout = setTimeout(() => setJustRedeemed(false), motion.celebrationMs);
      return () => clearTimeout(timeout);
    }
  }, [cardId, card]);

  if (loadError) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-phone flex-col items-center justify-center gap-3 bg-canvas px-4 text-center">
        <p className="font-display text-title-3 font-semibold text-ink">{t.card.loadError}</p>
        <p className="text-body-base text-muted">{t.card.loadErrorHint}</p>
        <Button variant="primary" onClick={retry}>
          {t.card.retry}
        </Button>
      </main>
    );
  }

  if (!cardId || !current || config.loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-canvas">
        <p className="text-body-base text-muted">{t.card.loading}</p>
      </main>
    );
  }

  const reward = config.rewardName ?? t.defaults.reward;

  return (
    <CustomerApp
      cardId={cardId}
      card={current}
      celebration={justRedeemed ? t.card.rewardEarned(reward) : null}
      shop={{
        name: config.shopName,
        rewardName: config.rewardName,
        logoUrl: config.logoUrl,
        welcomeBonus: config.welcomeBonus,
        doubleStampsToday: config.doubleStampsToday,
        appleWalletEnabled: config.appleWalletEnabled,
        googleWalletEnabled: config.googleWalletEnabled,
        emailRemindersEnabled: config.emailRemindersEnabled,
      }}
      onSavePhone={async (phone) => {
        const result = await setCardPhone(cardId, phone);
        if (!result.ok) return result;
        setOverride(result.card);
        return { ok: true };
      }}
      onRemovePhone={async () => {
        if (card && (await removeCardPhone(cardId))) setOverride({ ...card, phoneHint: undefined });
      }}
    />
  );
}
