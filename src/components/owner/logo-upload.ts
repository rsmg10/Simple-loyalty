import { product } from "@/config/product";

const LOGO_SIZE = product.branding.logoSizePx;

/**
 * Shrinks the chosen image to a square (cropping the middle) and returns it
 * as a data URL, small enough to store with the shop.
 */
export async function toLogoDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = LOGO_SIZE;
  canvas.height = LOGO_SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, LOGO_SIZE, LOGO_SIZE);
  const webp = canvas.toDataURL("image/webp", 0.85);
  // Older Safari can't encode WebP and silently returns PNG; either is fine.
  return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/png");
}

/** Saves the logo (or removes it with null). */
export async function uploadLogo(dataUrl: string | null): Promise<boolean> {
  const res = await fetch("/api/shop/logo", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dataUrl }),
  }).catch(() => null);
  return Boolean(res?.ok);
}
