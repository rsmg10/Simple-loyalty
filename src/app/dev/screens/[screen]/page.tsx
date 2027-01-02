import { notFound } from "next/navigation";
import { ScreenPreview } from "./ScreenPreview";
import { SCREENS, type ScreenId } from "./screens";

// Dev-only previews of the redesigned screens with sample data, for checking
// them against the Design canvas without a database. Not served in production.
export default function DevScreenPage({ params }: { params: { screen: string } }) {
  if (process.env.NODE_ENV === "production" || !(SCREENS as readonly string[]).includes(params.screen)) notFound();
  return <ScreenPreview screen={params.screen as ScreenId} />;
}
