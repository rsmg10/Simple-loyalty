import { notFound, redirect } from "next/navigation";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";
import { getOwnerUserId } from "@/lib/owner-auth";
import { getShopByOwnerUserId } from "@/lib/shop-repo";

// The 5-step shop setup. Multi-tenant only: a single-café deployment
// already has its one shop.
export default async function OwnerOnboardingPage() {
  const rootDomain = process.env.APP_ROOT_DOMAIN;
  if (!rootDomain) {
    notFound();
  }

  const ownerUserId = await getOwnerUserId();
  if (!ownerUserId) {
    redirect("/owner/login");
  }

  const existingShop = await getShopByOwnerUserId(ownerUserId);
  if (existingShop) {
    redirect(`https://${existingShop.slug ?? ""}.${rootDomain}/setup`);
  }

  return <OnboardingFlow rootDomain={rootDomain} />;
}
