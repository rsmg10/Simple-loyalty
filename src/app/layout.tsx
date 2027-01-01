import type { Metadata, Viewport } from "next";
import { I18nProvider } from "@/components/I18nProvider";
import { dirFor } from "@/lib/i18n/locale";
import { messages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/server";
import { getShop } from "@/lib/shop-repo";
import "./globals.css";
import { buildTheme, toCssVars } from "@/design/theme";

// generateMetadata() needs a live DB read for the shop name — force every
// page to render at request time instead of build time, or `next build`
// fails without a reachable Supabase connection (and a static build would
// never reflect a shop-name change made after deploy anyway).
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const shop = await getShop();
  const { meta } = messages[getRequestLocale()];

  return {
    title: `${shop.name} — ${meta.titleSuffix}`,
    description: meta.description,
    // No `manifest` here on purpose: the card page adds its own,
    // card-specific one (see HomeScreenPrompt), and staff/setup pages are
    // better saved as plain shortcuts to themselves.
    icons: {
      icon: "/icon.svg",
      apple: "/apple-touch-icon.png",
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: shop.name,
    },
  };
}

// The shop's theme (Settings > Theme), or the default when the request has
// no shop (e.g. the root domain of a multi-tenant deployment).
async function shopTheme() {
  try {
    const shop = await getShop();
    return buildTheme(shop.brandColor, shop.accentColor);
  } catch {
    return buildTheme(null, null);
  }
}

export async function generateViewport(): Promise<Viewport> {
  return { themeColor: (await shopTheme()).brand };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = getRequestLocale();
  const theme = await shopTheme();

  return (
    <html lang={locale} dir={dirFor(locale)} style={toCssVars(theme)}>
      <body className="bg-canvas font-sans text-body antialiased">
        <I18nProvider initialLocale={locale}>{children}</I18nProvider>
      </body>
    </html>
  );
}
