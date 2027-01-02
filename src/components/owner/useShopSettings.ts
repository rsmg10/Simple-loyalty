"use client";

import { useCallback, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { applyTheme, buildTheme } from "@/design/theme";
import { saveShopConfig, useShopConfig, type ShopConfig } from "@/lib/shop-config";

export type SettingsPatch = Partial<{
  shopName: string;
  stampsRequired: number;
  staffPin: string;
  rewardName: string | null;
  brandColor: string | null;
  accentColor: string | null;
  welcomeBonus: number;
  doubleStampWeekdays: number[];
}>;

/**
 * The shop's settings plus a save that changes only what is passed. The API
 * always needs the name and stamp count, so those come from the current
 * settings when a screen doesn't change them. A colour change also re-themes
 * the open page.
 */
export function useShopSettings(): {
  config: ShopConfig;
  save: (patch: SettingsPatch) => Promise<boolean>;
  saving: boolean;
  error: string | null;
} {
  const { t, locale } = useI18n();
  const config = useShopConfig();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = useCallback(
    async (patch: SettingsPatch) => {
      setSaving(true);
      setError(null);
      const result = await saveShopConfig({
        shopName: patch.shopName ?? config.shopName,
        stampsRequired: patch.stampsRequired ?? config.stampsRequired,
        ...patch,
      });
      setSaving(false);
      if (!result.ok) {
        // Server messages are English only; Arabic gets the generic message.
        setError(locale === "en" ? result.error : t.setup.saveFailed);
        return false;
      }
      if ("brandColor" in patch || "accentColor" in patch) {
        applyTheme(buildTheme(patch.brandColor !== undefined ? patch.brandColor : config.brandColor, patch.accentColor !== undefined ? patch.accentColor : config.accentColor));
      }
      config.reload();
      return true;
    },
    [config, locale, t.setup.saveFailed],
  );

  return { config, save, saving, error };
}
