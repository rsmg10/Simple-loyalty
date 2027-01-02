import type { CustomerJson } from "./customer-list";
import type { ReminderCustomer } from "./reminders";

/** The reminder lists GET /api/shop/reminders returns. */
export type ReminderListsJson = { oneAway: ReminderCustomer[]; rewardWaiting: ReminderCustomer[]; lapsed: ReminderCustomer[] };

export type Greeting = "morning" | "afternoon" | "evening";

/** Which greeting the Today tab opens with, by the shop's local hour. */
export function greetingFor(hour: number): Greeting {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  return "evening";
}

/** Why a customer is worth a message; also the colour of their row's stripe. */
export type CustomerReason = "waiting" | "near" | "quiet";

export type MessageTarget = ReminderCustomer & { reason: CustomerReason };

/**
 * Who to message today, most useful first: a reward is waiting, then one stamp
 * from a reward, then regulars who have gone quiet. Each phone appears once.
 */
export function messageToday(lists: ReminderListsJson, limit: number): MessageTarget[] {
  const seen = new Set<string>();
  const out: MessageTarget[] = [];
  const add = (list: ReminderCustomer[], reason: CustomerReason) => {
    for (const c of list) {
      if (out.length >= limit) return;
      if (seen.has(c.phone)) continue;
      seen.add(c.phone);
      out.push({ ...c, reason });
    }
  };
  add(lists.rewardWaiting, "waiting");
  add(lists.oneAway, "near");
  add(lists.lapsed, "quiet");
  return out;
}

/** The status of one customer in the list, from the reminder lists (null: nothing special). */
export function customerReason(phone: string, lists: ReminderListsJson): CustomerReason | null {
  if (lists.rewardWaiting.some((c) => c.phone === phone)) return "waiting";
  if (lists.oneAway.some((c) => c.phone === phone)) return "near";
  if (lists.lapsed.some((c) => c.phone === phone)) return "quiet";
  return null;
}

export type CustomerFilter = "recent" | "waiting" | "near" | "quiet";

/** Customers shown under a filter chip; "recent" keeps the API's order (latest visit first). */
export function filterCustomers(customers: CustomerJson[], lists: ReminderListsJson, filter: CustomerFilter): CustomerJson[] {
  if (filter === "recent") return customers;
  return customers.filter((c) => customerReason(c.phone, lists) === filter);
}

/** Days since a date (whole days, never negative). */
export function daysSince(iso: string, now: Date): number {
  return Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 86_400_000));
}
