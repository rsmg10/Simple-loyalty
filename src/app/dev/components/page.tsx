import { notFound } from "next/navigation";
import { ComponentsGallery } from "./ComponentsGallery";

// Dev-only gallery of the shared components (src/components/ds) in every
// state, for checking them against the Design canvas. Not served in production.
export default function DevComponentsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <ComponentsGallery />;
}
