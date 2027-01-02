import { describe, expect, it } from "vitest";
import { customerReason, daysSince, filterCustomers, greetingFor, messageToday, type ReminderListsJson } from "./owner-today";

const c = (phone: string) => ({ phone, stampsEarned: 1, stampsRequired: 10, lastStampedAt: null });
const lists: ReminderListsJson = { rewardWaiting: [c("+1")], oneAway: [c("+2"), c("+1")], lapsed: [c("+3")] };

describe("greetingFor", () => {
  it("greets by the time of day", () => {
    expect(greetingFor(6)).toBe("morning");
    expect(greetingFor(13)).toBe("afternoon");
    expect(greetingFor(20)).toBe("evening");
    expect(greetingFor(2)).toBe("evening");
  });
});

describe("messageToday", () => {
  it("puts waiting rewards first, then near, then quiet, once per phone", () => {
    expect(messageToday(lists, 10).map((t) => [t.phone, t.reason])).toEqual([
      ["+1", "waiting"],
      ["+2", "near"],
      ["+3", "quiet"],
    ]);
  });
  it("stops at the limit", () => {
    expect(messageToday(lists, 2)).toHaveLength(2);
  });
});

describe("customer status", () => {
  const customers = ["+1", "+2", "+3", "+4"].map((phone) => ({ phone, lifetimeStamps: 1, stampsEarned: 1, stampsRequired: 10, lastStampedAt: null }));
  it("takes the most urgent reason", () => {
    expect(customerReason("+1", lists)).toBe("waiting");
    expect(customerReason("+4", lists)).toBeNull();
  });
  it("filters by reason, or keeps everyone for recent", () => {
    expect(filterCustomers(customers, lists, "recent")).toHaveLength(4);
    expect(filterCustomers(customers, lists, "near").map((x) => x.phone)).toEqual(["+2"]);
  });
  it("counts whole days", () => {
    expect(daysSince("2027-01-01T00:00:00Z", new Date("2027-01-03T12:00:00Z"))).toBe(2);
    expect(daysSince("2027-01-05T00:00:00Z", new Date("2027-01-03T00:00:00Z"))).toBe(0);
  });
});
