import { product } from "../config/product";

/** Weekdays (0 = Sunday) in the order day pickers show them, starting on the shop's first day of the week. */
export function weekOrder(startsOn: number = product.calendar.weekStartsOn): number[] {
  return Array.from({ length: 7 }, (_, i) => (startsOn + i) % 7);
}

// 3 January 2027 is a Sunday; adding the weekday number gives that day.
const SUNDAY = Date.UTC(2027, 0, 3);

/** The name of a weekday in the viewer's language. */
export function weekdayName(day: number, locale: string, style: "long" | "short" = "long"): string {
  return new Intl.DateTimeFormat(locale, { weekday: style, timeZone: "UTC" }).format(new Date(SUNDAY + day * 86_400_000));
}

/** "Thursday and Friday": the days in week order, joined as the language joins a list. */
export function weekdayList(days: number[], locale: string): string {
  const order = weekOrder();
  const sorted = [...days].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(sorted.map((d) => weekdayName(d, locale)));
}

/** Adds or removes a day, keeping the list sorted (the API stores it sorted). */
export function toggleDay(days: number[], day: number): number[] {
  return (days.includes(day) ? days.filter((d) => d !== day) : [...days, day]).sort((a, b) => a - b);
}

/** A random PIN for a new staff member, `length` digits, not starting with 0. */
export function randomPin(length: number, random: () => number = Math.random): string {
  let pin = String(1 + Math.floor(random() * 9));
  while (pin.length < length) pin += String(Math.floor(random() * 10));
  return pin;
}
