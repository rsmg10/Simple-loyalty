"use client";

import { useI18n } from "@/components/I18nProvider";
import { cx, focusRing } from "@/components/ds";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "nfc", "0", "back"] as const;

const TONES = {
  dark: { key: "bg-night-raised text-on-night", nfc: "bg-brand text-on-brand" },
  light: { key: "bg-surface text-ink", nfc: "bg-brand text-on-brand" },
} as const;

const SIZES = {
  md: { grid: "gap-2", key: "h-key rounded-md text-title-2" },
  lg: { grid: "gap-2.5", key: "h-key-lg rounded-field text-count-sm" },
} as const;

/**
 * Number pad for the customer's phone number, laid out left to right like a
 * phone. The NFC key is shown but disabled until card reading exists.
 */
export function Keypad({ onKey, tone = "dark", size = "md" }: { onKey: (key: string) => void; tone?: keyof typeof TONES; size?: keyof typeof SIZES }) {
  const { t } = useI18n();
  return (
    <div dir="ltr" className={cx("grid grid-cols-3", SIZES[size].grid)}>
      {KEYS.map((key) => {
        const nfc = key === "nfc";
        return (
          <button
            key={key}
            type="button"
            disabled={nfc}
            onClick={() => onKey(key)}
            aria-label={nfc ? t.till.keyNfc : key === "back" ? t.till.keyDelete : undefined}
            className={cx(
              "font-display font-medium transition-opacity duration-control active:opacity-70",
              SIZES[size].key,
              nfc ? cx(TONES[tone].nfc, "text-small opacity-60") : TONES[tone].key,
              focusRing,
            )}
          >
            {nfc ? "NFC" : key === "back" ? "⌫" : key}
          </button>
        );
      })}
    </div>
  );
}
