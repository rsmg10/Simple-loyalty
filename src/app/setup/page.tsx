import LanguageToggle from "@/components/LanguageToggle";
import OwnerSignInPrompt from "@/components/OwnerSignInPrompt";
import OwnerSignOutButton from "@/components/OwnerSignOutButton";
import SetupPinFlow from "@/components/SetupPinFlow";
import { OwnerApp } from "@/components/owner/OwnerApp";
import { getOwnerUserId } from "@/lib/owner-auth";
import { getShop } from "@/lib/shop-repo";

export default async function SetupPage() {
  const shop = await getShop();

  if (shop.ownerUserId) {
    const ownerUserId = await getOwnerUserId();
    const isOwner = ownerUserId === shop.ownerUserId;

    if (isOwner) return <OwnerApp footer={<OwnerSignOutButton />} />;
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-md bg-canvas p-lg py-xxl">
        <OwnerSignInPrompt />
        <LanguageToggle />
      </main>
    );
  }

  return <SetupPinFlow />;
}
