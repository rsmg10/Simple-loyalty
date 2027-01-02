"use client";

import { useState } from "react";
import LanguageToggle from "@/components/LanguageToggle";
import { OwnerApp } from "@/components/owner/OwnerApp";
import StaffPinGate from "@/components/StaffPinGate";

// Single-café deployments without an owner account: the manager PIN opens the owner app.
export default function SetupPinFlow() {
  const [unlocked, setUnlocked] = useState(false);
  if (unlocked) return <OwnerApp />;
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-canvas p-6">
      <StaffPinGate requireManager onUnlock={() => setUnlocked(true)} />
      <LanguageToggle />
    </main>
  );
}
