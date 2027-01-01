"use client";

import { useEffect, useState } from "react";
import { customerScreen } from "@/lib/customer-screen";
import { CardHome } from "./CardHome";
import { CardOptionsSheet } from "./CardOptionsSheet";
import { JoinScreen, type SavePhoneResult } from "./JoinScreen";
import { RewardScreen } from "./RewardScreen";
import { SaveSheet } from "./SaveSheet";
import { useCardManifest, useHomeScreenInstall } from "./useHomeScreenInstall";
import type { CustomerCard, CustomerShop } from "./types";

const JOIN_SKIPPED_KEY = "join_skipped";

function readJoinSkipped(): boolean {
  try {
    return window.localStorage.getItem(JOIN_SKIPPED_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * The customer's side of the app for one loaded card: picks the join, card
 * or reward screen and owns the sheets. Data and actions come in as props,
 * so the same screens render from the API or from sample data.
 */
export function CustomerApp({
  shop,
  card,
  cardId,
  celebration,
  onSavePhone,
  onRemovePhone,
}: {
  shop: CustomerShop;
  card: CustomerCard;
  cardId: string;
  celebration?: string | null;
  onSavePhone: (phone: string) => Promise<SavePhoneResult>;
  onRemovePhone: () => Promise<void>;
}) {
  const [joinSkipped, setJoinSkipped] = useState(true);
  const [viewingStamps, setViewingStamps] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const install = useHomeScreenInstall();
  useCardManifest(cardId);

  useEffect(() => setJoinSkipped(readJoinSkipped()), []);

  const screen = customerScreen({
    stampsEarned: card.stampsEarned,
    redemptions: card.redemptions,
    rewardsAvailable: card.rewardsAvailable,
    hasPhone: Boolean(card.phoneHint),
    welcomeBonus: shop.welcomeBonus,
    joinSkipped,
    viewingStamps,
  });

  const canSave = install.mode !== null || shop.appleWalletEnabled || shop.googleWalletEnabled;
  // Offer to save the card once it has earned something, once per phone.
  const earned = card.stampsEarned > shop.welcomeBonus || card.redemptions > 0;
  useEffect(() => {
    if (screen === "card" && earned && install.mode && !install.dismissed) setSaveOpen(true);
  }, [screen, earned, install.mode, install.dismissed]);

  function skipJoin() {
    try {
      window.localStorage.setItem(JOIN_SKIPPED_KEY, "1");
    } catch {
      // Private mode: the join screen comes back next visit.
    }
    setJoinSkipped(true);
  }

  function closeSave() {
    setSaveOpen(false);
    install.dismiss();
  }

  if (screen === "join") return <JoinScreen shop={shop} card={card} onSavePhone={onSavePhone} onLater={skipJoin} />;
  if (screen === "reward") return <RewardScreen shop={shop} card={card} cardId={cardId} onViewCard={() => setViewingStamps(true)} />;

  return (
    <>
      <CardHome shop={shop} card={card} cardId={cardId} celebration={celebration} onOpenOptions={() => setOptionsOpen(true)} />
      <CardOptionsSheet
        open={optionsOpen}
        onClose={() => setOptionsOpen(false)}
        cardId={cardId}
        card={card}
        emailRemindersEnabled={shop.emailRemindersEnabled}
        canSave={canSave}
        onOpenSave={() => {
          setOptionsOpen(false);
          setSaveOpen(true);
        }}
        onSavePhone={onSavePhone}
        onRemovePhone={onRemovePhone}
      />
      <SaveSheet
        open={saveOpen}
        onClose={closeSave}
        cardId={cardId}
        installMode={install.mode}
        onInstall={install.install}
        appleWalletEnabled={shop.appleWalletEnabled}
        googleWalletEnabled={shop.googleWalletEnabled}
      />
    </>
  );
}
