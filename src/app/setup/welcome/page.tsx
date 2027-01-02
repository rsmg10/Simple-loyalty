import { redirect } from "next/navigation";
import { OnboardingFinish } from "@/components/onboarding/OnboardingFinish";
import { getOwnerUserId } from "@/lib/owner-auth";
import { getShop } from "@/lib/shop-repo";

// Last step of the shop setup, on the new shop's own address. Only its owner
// gets here; anyone else goes to the normal setup sign-in.
export default async function SetupWelcomePage() {
  const shop = await getShop();
  const ownerUserId = shop.ownerUserId ? await getOwnerUserId() : null;
  if (!shop.ownerUserId || ownerUserId !== shop.ownerUserId) {
    redirect("/setup");
  }
  return <OnboardingFinish />;
}
