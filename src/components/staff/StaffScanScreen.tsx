"use client";

import { useId } from "react";
import { useI18n } from "@/components/I18nProvider";
import { CameraScanner, ScanFrame } from "./CameraScanner";
import { Keypad } from "./Keypad";
import { LookupField } from "./LookupField";
import { DoubleDayBanner, StaffHeader } from "./StaffHeader";

export type ScanProps = {
  shopName: string;
  doubleToday: boolean;
  notFound: boolean;
  cameraActive: boolean;
  cameraError: boolean;
  value: string;
  onChange: (value: string) => void;
  onKey: (key: string) => void;
  onSubmit: () => void;
  onCode: (code: string) => void;
  onCameraError: () => void;
};

/** Find the customer's card: camera, or their phone number on the keypad (StaffScan artboard). */
export function StaffScanScreen(p: ScanProps) {
  const { t } = useI18n();
  const fieldId = useId();
  return (
    <main className="mx-auto flex min-h-dvh max-w-phone flex-col gap-3 bg-ink px-4 pb-5 pt-13 text-on-night">
      <StaffHeader shopName={p.shopName} />
      {p.doubleToday && <DoubleDayBanner />}

      <div className="relative flex h-camera flex-col items-center justify-end overflow-hidden rounded-xl bg-night-deep pb-3.5">
        {!p.cameraError && <CameraScanner active={p.cameraActive} onCode={p.onCode} onError={p.onCameraError} />}
        {!p.cameraError && <ScanFrame />}
        <span className="relative text-small text-night-text">{p.cameraError ? t.staff.cameraUnavailable : t.till.cameraHint}</span>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={fieldId} className="text-small font-semibold text-night-muted">
          {t.till.lookupLabel}
        </label>
        <LookupField id={fieldId} value={p.value} onChange={p.onChange} onSubmit={p.onSubmit} searchLabel={t.till.search} />
        {p.notFound && (
          <p role="alert" className="text-small font-semibold text-reward">
            {t.staff.notFoundBody}
          </p>
        )}
      </div>

      <Keypad onKey={p.onKey} />
    </main>
  );
}
