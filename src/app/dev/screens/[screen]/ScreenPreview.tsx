"use client";

import { useI18n } from "@/components/I18nProvider";
import { CardHome } from "@/components/customer/CardHome";
import { JoinScreen } from "@/components/customer/JoinScreen";
import { RewardScreen } from "@/components/customer/RewardScreen";
import { SaveSheet } from "@/components/customer/SaveSheet";
import type { CustomerCard, CustomerShop } from "@/components/customer/types";
import type { ScreenId } from "./screens";


// Sample data matching the canvas artboards (10 stamps, 2 welcome stamps).
const CARD_ID = "00000000-0000-4000-8000-000000000000";

function sampleShop(name: string): CustomerShop {
  return {
    name,
    rewardName: null,
    logoUrl: null,
    welcomeBonus: 2,
    doubleStampsToday: false,
    appleWalletEnabled: true,
    googleWalletEnabled: false,
    emailRemindersEnabled: false,
  };
}

const base: CustomerCard = { stampsEarned: 7, stampsRequired: 10, redemptions: 0, rewardsAvailable: 0, phoneHint: "••• 521" };
const noop = () => {};

export function ScreenPreview({ screen }: { screen: ScreenId }) {
  const { t } = useI18n();
  const shop = sampleShop(t.devComponents.sampleShop);

  switch (screen) {
    case "join":
      return <JoinScreen shop={shop} card={{ ...base, stampsEarned: 2, phoneHint: undefined }} onSavePhone={async () => ({ ok: true })} onLater={noop} />;
    case "card":
      return <CardHome shop={shop} card={base} cardId={CARD_ID} onOpenOptions={noop} />;
    case "card-double":
      return <CardHome shop={{ ...shop, doubleStampsToday: true }} card={{ ...base, stampsEarned: 3, phoneHint: undefined }} cardId={CARD_ID} onOpenOptions={noop} />;
    case "reward":
      return <RewardScreen shop={shop} card={{ ...base, stampsEarned: 0, redemptions: 1, rewardsAvailable: 1 }} cardId={CARD_ID} onViewCard={noop} />;
    case "save":
      return (
        <>
          <CardHome shop={shop} card={base} cardId={CARD_ID} onOpenOptions={noop} />
          <SaveSheet open onClose={noop} cardId={CARD_ID} installMode="native" onInstall={async () => false} appleWalletEnabled googleWalletEnabled={false} />
        </>
      );
  }
}
