"use client";

import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import LanguageToggle from "@/components/LanguageToggle";
import StaffPinGate from "@/components/StaffPinGate";
import { StaffTill } from "@/components/staff/StaffTill";

export default function StaffPage() {
  const { t } = useI18n();
  const [unlocked, setUnlocked] = useState(false);
  if (unlocked) return <StaffTill />;
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-canvas p-6">
      <StaffPinGate onUnlock={() => setUnlocked(true)} />
      <Link href="/setup" className="min-h-touch text-ui text-muted underline underline-offset-2">
        {t.staff.setupLink}
      </Link>
      <LanguageToggle />
    </main>
  );
}
