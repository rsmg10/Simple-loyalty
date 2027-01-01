"use client";

import { QRCodeSVG } from "qrcode.react";
import { rawColors } from "@/design/tokens";

type CardQRCodeProps = {
  value: string;
  size?: number;
  label: string;
};

export default function CardQRCode({
  value,
  size = 144,
  label,
}: CardQRCodeProps) {
  return (
    <div
      className="flex justify-center rounded-md bg-canvas p-md"
      role="img"
      aria-label={label}
    >
      <QRCodeSVG value={value} size={size} fgColor={rawColors.qrForeground} bgColor={rawColors.qrBackground} />
    </div>
  );
}
