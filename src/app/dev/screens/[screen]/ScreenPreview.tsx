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
import { BottomNav } from "@/components/ds";
import { CustomerDetailScreen } from "@/components/owner/CustomerDetailScreen";
import { CustomersScreen } from "@/components/owner/CustomersScreen";
import { TodayScreen } from "@/components/owner/TodayScreen";
import { OffersScreen } from "@/components/owner/OffersScreen";
import { DoubleEditorScreen, RewardEditorScreen } from "@/components/owner/EditorScreens";
import { CardDesignScreen, ShopHubScreen } from "@/components/owner/ShopScreens";
import { StaffScreen } from "@/components/owner/StaffScreen";
import { MoreScreen } from "@/components/owner/MoreScreen";
import { BrandStep, ReadyStep, RewardStep, StaffStep, TypeStep } from "@/components/onboarding/SetupSteps";
import type { ReminderListsJson } from "@/lib/owner-today";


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
const rc = (phone: string, stampsEarned: number, lastStampedAt: string | null) => ({ phone, stampsEarned, stampsRequired: 10, lastStampedAt });
const lists: ReminderListsJson = {
  rewardWaiting: [rc("+218928701143", 3, "2026-12-12T10:00:00Z")],
  oneAway: [rc("+218944550098", 9, "2027-01-01T10:00:00Z")],
  lapsed: [rc("+218916027310", 3, "2026-11-28T10:00:00Z")],
};
const customers = [
  { phone: "+218912345521", lifetimeStamps: 26, stampsEarned: 8, stampsRequired: 10, lastStampedAt: "2027-01-02T10:00:00Z" },
  { phone: "+218928701143", lifetimeStamps: 13, stampsEarned: 3, stampsRequired: 10, lastStampedAt: "2026-12-12T10:00:00Z" },
  { phone: "+218944550098", lifetimeStamps: 9, stampsEarned: 9, stampsRequired: 10, lastStampedAt: "2027-01-01T10:00:00Z" },
  { phone: "+218916027310", lifetimeStamps: 13, stampsEarned: 3, stampsRequired: 10, lastStampedAt: "2026-11-28T10:00:00Z" },
];
const history = [
  { id: "h1", kind: "stamp" as const, cardId: CARD_ID, customer: "••• 521", staffName: "Ahmed", stampsAdded: 1, bonusStamps: 1, rewardsEarned: 0, rewardsUsed: 0, createdAt: "2027-01-02T10:42:00Z", undone: false },
  { id: "h2", kind: "redeem" as const, cardId: CARD_ID, customer: "••• 521", staffName: "Salma", stampsAdded: 0, bonusStamps: 0, rewardsEarned: 0, rewardsUsed: 1, createdAt: "2026-12-20T09:10:00Z", undone: false },
  { id: "h3", kind: "stamp" as const, cardId: CARD_ID, customer: "••• 521", staffName: null, stampsAdded: 1, bonusStamps: 0, rewardsEarned: 0, rewardsUsed: 0, createdAt: "2026-12-18T09:10:00Z", undone: true },
];
const fmt = (iso: string) => new Date(iso).toISOString().slice(5, 10);

function OwnerFrame({ tab, children }: { tab: string; children: React.ReactNode }) {
  const { t } = useI18n();
  const items = (["today", "offers", "customers", "shop", "more"] as const).map((id) => ({ id, label: t.ownerNav[id], href: `#${id}`, icon: id }));
  return (
    <div className="mx-auto flex h-dvh max-w-phone flex-col overflow-hidden bg-canvas text-ink">
      {children}
      <BottomNav items={items} activeId={tab} label={t.ownerNav.label} />
    </div>
  );
}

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
    case "owner-today":
      return (
        <OwnerFrame tab="today">
          <TodayScreen
            shopName={shop.name}
            logoUrl={null}
            greeting="morning"
            weekday="Thursday"
            returning={23}
            returnRate={41}
            week={{ visits: 46, newCustomers: 4, rewardsUsed: 5 }}
            targets={[
              { ...lists.lapsed[0], reason: "quiet" },
              { ...lists.rewardWaiting[0], reason: "waiting" },
              { ...lists.oneAway[0], reason: "near" },
            ]}
            now={new Date("2027-01-02T10:00:00Z")}
          />
        </OwnerFrame>
      );
    case "owner-customers":
      return (
        <OwnerFrame tab="customers">
          <CustomersScreen customers={customers} lists={lists} formatDate={fmt} onOpen={noop} searchError={false} copied={false} onCopyAll={noop} />
        </OwnerFrame>
      );
    case "owner-customer":
      return (
        <OwnerFrame tab="customers">
          <CustomerDetailScreen
            customer={{ ...staffCard, stampsEarned: 8, redemptions: 1, phone: "+218912345521", visits: 14, lifetimeStamps: 26, lastStampedAt: null, createdAt: "2026-09-03T10:00:00Z", history } as never}
            reward={reward}
            formatDate={fmt}
            formatDateTime={fmt}
            busy={false}
            onBack={noop}
            onSetStamps={async () => true}
            onDelete={noop}
          />
        </OwnerFrame>
      );
    case "owner-offers":
      return (
        <OwnerFrame tab="offers">
          <OffersScreen
            reward={reward}
            stampsRequired={10}
            welcomeBonus={2}
            doubleDays={[4]}
            saving={false}
            onEditReward={noop}
            onEditDouble={noop}
            onSetWelcome={async () => true}
            onStopDouble={noop}
          />
        </OwnerFrame>
      );
    case "owner-double":
      return (
        <OwnerFrame tab="offers">
          <DoubleEditorScreen shopName={shop.name} initialDays={[0, 1]} saving={false} error={null} onBack={noop} onSave={noop} onStop={noop} />
        </OwnerFrame>
      );
    case "owner-reward":
      return (
        <OwnerFrame tab="offers">
          <RewardEditorScreen initial={{ rewardName: "", stampsRequired: 10, welcomeBonus: 2 }} saving={false} error={null} onBack={noop} onSave={noop} />
        </OwnerFrame>
      );
    case "owner-shop":
      return (
        <OwnerFrame tab="shop">
          <ShopHubScreen shopName={shop.name} logoUrl={null} host="nakhla.khatm.ly" staffCount={3} logoError={false} onOpen={noop} onLogo={noop} />
        </OwnerFrame>
      );
    case "owner-design":
      return (
        <OwnerFrame tab="shop">
          <CardDesignScreen shopName={shop.name} reward={reward} stampsRequired={10} brandColor={null} accentColor={null} saving={false} onChange={noop} onBack={noop} />
        </OwnerFrame>
      );
    case "owner-staff":
      return (
        <OwnerFrame tab="shop">
          <StaffScreen
            shopName={shop.name}
            staff={[
              { id: "s1", name: "Ahmed", active: true, createdAt: "" },
              { id: "s2", name: "Salma", active: true, createdAt: "" },
              { id: "s3", name: "Khaled", active: false, createdAt: "" },
            ]}
            busy={false}
            onAdd={async () => null}
            onSetActive={noop}
            onBack={noop}
          />
        </OwnerFrame>
      );
    case "owner-more":
      return (
        <OwnerFrame tab="more">
          <MoreScreen shopName={shop.name} saving={false} error={null} onSaveName={async () => true} onSavePin={async () => true} />
        </OwnerFrame>
      );
    case "setup-type":
      return <TypeStep value="cafe" onChange={noop} onNext={noop} />;
    case "setup-brand":
      return (
        <BrandStep
          name={shop.name}
          onName={noop}
          slug="nakhla"
          onSlug={noop}
          slugValid
          slugError={null}
          editingSlug={false}
          onEditSlug={noop}
          rootDomain="khatm.ly"
          color={null}
          onColor={noop}
          reward={reward}
          stampsRequired={10}
          welcomeBonus={2}
          onBack={noop}
          onNext={noop}
        />
      );
    case "setup-reward":
      return <RewardStep value={{ rewardName: "", stampsRequired: 10, welcomeBonus: 2 }} onChange={noop} onBack={noop} onNext={noop} />;
    case "setup-staff":
      return (
        <StaffStep
          managerPin="123"
          onManagerPin={noop}
          staff={[
            { name: "Ahmed", pin: "4821" },
            { name: "Salma", pin: "7305" },
          ]}
          onStaff={noop}
          onAddStaff={noop}
          shopName={shop.name}
          busy={false}
          error={null}
          onBack={noop}
          onNext={noop}
        />
      );
    case "setup-ready":
      return <ReadyStep shopName={shop.name} summary={t.onboarding.ready.summary(reward, 10, 2, 2)} status="done" onGo={noop} />;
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
