"use client";

import { useCallback, useEffect, useState } from "react";
import { detectInstallMode, type InstallMode } from "@/lib/install-prompt";

// Saving the card to the home screen. Chrome's install prompt fires once per
// page load, possibly before React mounts, so it is caught at module level.
// The card page points the manifest at `?card=<id>` so the icon opens that
// card (see buildWebManifest).

const DISMISSED_KEY = "home_screen_prompt_dismissed";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let nativePrompt: BeforeInstallPromptEvent | null = null;
const subscribers = new Set<() => void>();
const notify = () => subscribers.forEach((subscriber) => subscriber());

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

function writeDismissed() {
  try {
    window.localStorage.setItem(DISMISSED_KEY, "1");
  } catch {
    // Private mode: the prompt just comes back next visit.
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // our own sheet replaces Chrome's mini-infobar
    nativePrompt = event as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    nativePrompt = null;
    writeDismissed();
    notify();
  });
}

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** Points the page's manifest at this card, so a home-screen icon opens it. */
export function useCardManifest(cardId: string | null) {
  useEffect(() => {
    if (!cardId) return;
    let link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "manifest";
      document.head.appendChild(link);
    }
    link.href = `/manifest.webmanifest?card=${cardId}`;
  }, [cardId]);
}

/**
 * How this browser can save the card (null: it can't, or it already did),
 * whether the customer dismissed the offer, and the native install action.
 */
export function useHomeScreenInstall(): {
  mode: InstallMode | null;
  dismissed: boolean;
  dismiss: () => void;
  install: () => Promise<boolean>;
} {
  const [mode, setMode] = useState<InstallMode | null>(null);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    const update = () => {
      setDismissed(readDismissed());
      setMode(
        detectInstallMode({
          userAgent: navigator.userAgent,
          standalone: isStandalone(),
          hasNativePrompt: nativePrompt !== null,
          maxTouchPoints: navigator.maxTouchPoints,
        }),
      );
    };
    update();
    subscribers.add(update);
    return () => {
      subscribers.delete(update);
    };
  }, []);

  const dismiss = useCallback(() => {
    writeDismissed();
    setDismissed(true);
  }, []);

  const install = useCallback(async () => {
    const prompt = nativePrompt;
    if (!prompt) return false;
    nativePrompt = null; // single use
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") {
      writeDismissed();
      setDismissed(true);
      return true;
    }
    notify(); // falls back to the menu instructions
    return false;
  }, []);

  return { mode, dismissed, dismiss, install };
}
