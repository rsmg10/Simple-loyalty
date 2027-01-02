"use client";

import { useI18n } from "@/components/I18nProvider";
import { CardHome } from "@/components/customer/CardHome";
import { JoinScreen } from "@/components/customer/JoinScreen";
import { RewardScreen } from "@/components/customer/RewardScreen";
import { SaveSheet } from "@/components/customer/SaveSheet";
import type { CustomerCard, CustomerShop } from "@/components/customer/types";
import type { ScreenId } from "./screens";
import { StaffDoneScreen } from "@/components/staff/StaffDoneScreen";
import { StaffScanScreen } from "@/components/staff/StaffScanScreen";
import { StaffStampScreen } from "@/components/staff/StaffStampScreen";
import { TillTablet } from "@/components/staff/TillTablet";
import type { CardRecord } from "@/lib/card-store";
import type { TillDone } from "@/lib/till";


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

const staffCard: CardRecord = { id: CARD_ID, stampsEarned: 6, stampsRequired: 10, redemptions: 1, rewardsAvailable: 0, lastSeenRedemptions: 1, phoneHint: "••• 521" };
const served: TillDone = {
  kind: "redeem",
  cardId: CARD_ID,
  card: { ...staffCard, stampsEarned: 0, rewardsAvailable: 0 },
  added: 0,
  completed: 0,
  eventId: "e1",
  undoFailed: false,
  at: 0,
};
const stamped: TillDone = { ...served, kind: "stamp", card: { ...staffCard, stampsEarned: 8 }, added: 2 };

export function ScreenPreview({ screen }: { screen: ScreenId }) {
  const { t } = useI18n();
  const shop = sampleShop(t.devComponents.sampleShop);
  const reward = t.defaults.reward;
  const staffCommon = { shopName: shop.name, reward, time: "10:42", canUndo: true, busy: false, onRedeem: noop, onUndo: noop, onNext: noop };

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
    case "staff-scan":
      return (
        <StaffScanScreen
          shopName={shop.name}
          doubleToday
          notFound={false}
          cameraActive={false}
          cameraError={false}
          value="0912345521"
          onChange={noop}
          onKey={noop}
          onSubmit={noop}
          onCode={noop}
          onCameraError={noop}
        />
      );
    case "staff-stamp":
      return (
        <StaffStampScreen
          shopName={shop.name}
          reward={reward}
          card={{ ...staffCard, rewardsAvailable: 1 }}
          count={2}
          maxCount={5}
          doubleToday={false}
          busy={false}
          onCount={noop}
          onStamp={noop}
          onRedeem={noop}
          onBack={noop}
          onMoveCard={noop}
        />
      );
    case "staff-reward":
      return <StaffDoneScreen {...staffCommon} done={served} />;
    case "staff-done":
      return <StaffDoneScreen {...staffCommon} done={stamped} />;
    case "till":
      return (
        <TillTablet
          shopName={shop.name}
          reward={reward}
          doubleToday
          value="0912341143"
          onChange={noop}
          onKey={noop}
          onSubmit={noop}
          notFound={false}
          cameraOpen={false}
          cameraError={false}
          onToggleCamera={noop}
          onCode={noop}
          onCameraError={noop}
          card={{ ...staffCard, stampsEarned: 3, rewardsAvailable: 1 }}
          count={2}
          maxCount={5}
          onCount={noop}
          onStamp={noop}
          onRedeem={noop}
          done={null}
          undone={false}
          onNext={noop}
          busy={false}
          log={[
            { eventId: "e1", kind: "stamp", added: 2, phoneHint: "••• 521", at: 0, undone: false },
            { eventId: "e2", kind: "redeem", added: 0, phoneHint: "••• 143", at: 0, undone: false },
            { eventId: "e3", kind: "stamp", added: 1, phoneHint: "••• 098", at: 0, undone: true },
          ]}
          formatTime={() => "10:42"}
          canUndoAt={() => true}
          onUndo={noop}
        />
      );
  }
}
