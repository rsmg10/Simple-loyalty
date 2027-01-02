import { QRCodeSVG } from "qrcode.react";
import { rawColors } from "@/design/tokens";
import { cx } from "@/components/ds";

/** The card's QR code, dark on white so any camera reads it. */
export function CardQR({ value, label, className }: { value: string; label: string; className?: string }) {
  return (
    <div role="img" aria-label={label} className={cx("flex-none", className)}>
      <QRCodeSVG value={value} fgColor={rawColors.qrForeground} bgColor={rawColors.qrBackground} className="h-full w-full" />
    </div>
  );
}
