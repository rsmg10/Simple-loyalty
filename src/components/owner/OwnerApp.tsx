"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { BottomNav, type BottomNavItem } from "@/components/ds";
import SettingsForm from "@/components/SettingsForm";
import StaffManager from "@/components/StaffManager";
import { motion } from "@/design/tokens";
import type { CustomerDetailJson } from "@/lib/customer-detail";
import { returnRatePercent } from "@/lib/shop-stats";
import { useJson, useShopConfig, useShopCustomers, useShopStats } from "@/lib/shop-config";
import type { TrendWeek } from "@/lib/trends";
import { greetingFor, messageToday, type ReminderListsJson } from "@/lib/owner-today";
import { CustomerDetailScreen } from "./CustomerDetailScreen";
import { CustomersScreen } from "./CustomersScreen";
import { OwnerScreen } from "./parts";
import { TodayScreen } from "./TodayScreen";

export const OWNER_TABS = ["today", "offers", "customers", "shop", "more"] as const;
export type OwnerTab = (typeof OWNER_TABS)[number];

const EMPTY_LISTS: ReminderListsJson = { oneAway: [], rewardWaiting: [], lapsed: [] };
const MESSAGE_LIMIT = 4;

/** The owner app (Owner app page): five tabs under one bottom navigation. The tab lives in the URL (?tab=…). */
export function OwnerApp({ footer }: { footer?: React.ReactNode }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const tabParam = params.get("tab");
  const tab: OwnerTab = (OWNER_TABS as readonly string[]).includes(tabParam ?? "") ? (tabParam as OwnerTab) : "today";
  const cardParam = params.get("card");

  const config = useShopConfig();
  const stats = useShopStats();
  const { customers } = useShopCustomers();
  const reminders = useJson<ReminderListsJson>("/api/shop/reminders");
  const trends = useJson<{ weeks: TrendWeek[] }>("/api/shop/trends");
  const detail = useJson<CustomerDetailJson>(cardParam ? `/api/shop/cards/${cardParam}` : null);
  const [searchError, setSearchError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const lists = reminders.data ?? EMPTY_LISTS;
  const reward = config.rewardName ?? t.defaults.reward;
  const now = new Date();
  const formatDate = (iso: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(new Date(iso));
  const formatDateTime = (iso: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  const go = (query: Record<string, string>) => router.push(`${pathname}?${new URLSearchParams(query)}`);

  async function openCustomer(query: string) {
    setSearchError(false);
    const res = await fetch("/api/shop/cards/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    }).catch(() => null);
    if (!res?.ok) return setSearchError(true);
    const { cardId } = (await res.json()) as { cardId: string };
    go({ tab: "customers", card: cardId });
  }

  async function setStamps(stampsEarned: number): Promise<boolean> {
    if (!cardParam) return false;
    setBusy(true);
    const res = await fetch(`/api/shop/cards/${cardParam}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stampsEarned }),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) detail.reload();
    return Boolean(res?.ok);
  }

  async function deleteCard() {
    if (!cardParam || !window.confirm(t.lookup.deleteConfirm)) return;
    setBusy(true);
    const res = await fetch(`/api/shop/cards/${cardParam}`, { method: "DELETE" }).catch(() => null);
    setBusy(false);
    if (res?.ok) go({ tab: "customers" });
  }

  async function copyAll() {
    await navigator.clipboard?.writeText(customers.map((c) => c.phone).join("\n")).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), motion.copiedFeedbackMs);
  }

  const week = trends.data?.weeks.find((w) => w.weeksAgo === 0) ?? { visits: 0, newCustomers: 0, rewardsUsed: 0 };
  const navItems: BottomNavItem[] = OWNER_TABS.map((id) => ({ id, label: t.ownerNav[id], href: `${pathname}?tab=${id}`, icon: id }));

  let screen: React.ReactNode;
  if (tab === "today") {
    screen = (
      <TodayScreen
        shopName={config.shopName}
        logoUrl={config.logoUrl}
        greeting={greetingFor(now.getHours())}
        weekday={new Intl.DateTimeFormat(locale, { weekday: "long" }).format(now)}
        returning={stats.returningCustomers}
        returnRate={returnRatePercent(stats)}
        week={week}
        targets={messageToday(lists, MESSAGE_LIMIT)}
        now={now}
      />
    );
  } else if (tab === "customers" && cardParam && detail.data) {
    screen = (
      <CustomerDetailScreen
        customer={detail.data}
        reward={reward}
        formatDate={formatDate}
        formatDateTime={formatDateTime}
        busy={busy}
        onBack={() => go({ tab: "customers" })}
        onSetStamps={setStamps}
        onDelete={deleteCard}
      />
    );
  } else if (tab === "customers") {
    screen = (
      <CustomersScreen
        customers={customers}
        lists={lists}
        formatDate={formatDate}
        onOpen={openCustomer}
        searchError={searchError}
        copied={copied}
        onCopyAll={copyAll}
      />
    );
  } else {
    // Rebuilt in the next step (offers, shop, more).
    screen = (
      <OwnerScreen>
        {tab === "more" && <StaffManager />}
        <SettingsForm />
        {footer}
      </OwnerScreen>
    );
  }

  return (
    <div className="mx-auto flex h-dvh max-w-phone flex-col overflow-hidden bg-canvas text-ink">
      {screen}
      <BottomNav items={navItems} activeId={tab} label={t.ownerNav.label} />
    </div>
  );
}
