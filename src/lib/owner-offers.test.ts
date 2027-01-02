import { describe, expect, it } from "vitest";
import { randomPin, toggleDay, weekdayList, weekdayName, weekOrder } from "./owner-offers";

describe("owner offers helpers", () => {
  it("starts the week on Saturday by default", () => {
    expect(weekOrder()).toEqual([6, 0, 1, 2, 3, 4, 5]);
    expect(weekOrder(0)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
  it("names weekdays", () => {
    expect(weekdayName(0, "en")).toBe("Sunday");
    expect(weekdayName(4, "en", "short")).toBe("Thu");
  });
  it("lists days in week order", () => {
    expect(weekdayList([5, 4], "en")).toBe("Thursday and Friday");
    expect(weekdayList([0, 6], "en")).toBe("Saturday and Sunday");
  });
  it("toggles a day and keeps the list sorted", () => {
    expect(toggleDay([4], 1)).toEqual([1, 4]);
    expect(toggleDay([1, 4], 4)).toEqual([1]);
  });
  it("makes a PIN of the right length that doesn't start with 0", () => {
    expect(randomPin(4, () => 0)).toBe("1000");
    expect(randomPin(4, () => 0.99)).toBe("9999");
  });
});
