import { describe, expect, it } from "vitest";
import type { CardRecord } from "./card-store";
import { canUndo, initialTill, logAction, markUndone, pressKey, previewAdded, tillReducer, type TillState } from "./till";

const card: CardRecord = { id: "c1", stampsEarned: 3, stampsRequired: 10, redemptions: 0, rewardsAvailable: 0, lastSeenRedemptions: 0, phoneHint: "••• 521" };
const stampScreen: TillState = { screen: "stamp", target: { id: "c1", card, manual: false }, count: 1 };

describe("tillReducer", () => {
  it("opens the stamp screen for a found card with one stamp", () => {
    expect(tillReducer(initialTill, { type: "found", target: { id: "c1", card, manual: true } })).toEqual({
      screen: "stamp",
      target: { id: "c1", card, manual: true },
      count: 1,
    });
  });
  it("stays on scan with a not-found message", () => {
    expect(tillReducer(initialTill, { type: "notFound" })).toEqual({ screen: "scan", notFound: true });
  });
  it("keeps the count between 1 and the limit", () => {
    expect(tillReducer(stampScreen, { type: "count", count: 0, max: 5 })).toMatchObject({ count: 1 });
    expect(tillReducer(stampScreen, { type: "count", count: 9, max: 5 })).toMatchObject({ count: 5 });
  });
  it("counts bonus stamps and completed cards after stamping", () => {
    const next = tillReducer(
      { ...stampScreen, count: 2 },
      { type: "stamped", card: { ...card, redemptions: 1, eventId: "e1", bonus: 2 }, previousRedemptions: 0, at: 5 },
    );
    expect(next).toMatchObject({ screen: "done", done: { kind: "stamp", added: 4, completed: 1, eventId: "e1", at: 5 } });
  });
  it("records a redeemed reward", () => {
    const next = tillReducer(stampScreen, { type: "redeemed", cardId: "c1", card: { ...card, eventId: "e2" }, at: 1 });
    expect(next).toMatchObject({ screen: "done", done: { kind: "redeem", added: 0, eventId: "e2" } });
  });
  it("goes to undone, or flags a failed undo", () => {
    const done = tillReducer(stampScreen, { type: "redeemed", cardId: "c1", card: { ...card, eventId: "e2" }, at: 1 });
    expect(tillReducer(done, { type: "undone" })).toEqual({ screen: "undone" });
    expect(tillReducer(done, { type: "undoFailed" })).toMatchObject({ done: { undoFailed: true } });
  });
  it("ignores actions that don't fit the screen", () => {
    expect(tillReducer(initialTill, { type: "undone" })).toBe(initialTill);
    expect(tillReducer(initialTill, { type: "count", count: 3, max: 5 })).toBe(initialTill);
  });
});

describe("till helpers", () => {
  it("doubles the preview on double days", () => {
    expect(previewAdded(2, false)).toBe(2);
    expect(previewAdded(2, true)).toBe(4);
  });
  it("logs actions newest first and marks undone", () => {
    const done = { kind: "stamp" as const, cardId: "c1", card, added: 1, completed: 0, eventId: "e1", undoFailed: false, at: 1 };
    const log = logAction(logAction([], done, 2), { ...done, eventId: "e2" }, 2);
    expect(log.map((e) => e.eventId)).toEqual(["e2", "e1"]);
    expect(logAction(log, { ...done, eventId: "e3" }, 2).map((e) => e.eventId)).toEqual(["e3", "e2"]);
    expect(logAction(log, { ...done, eventId: null }, 2)).toBe(log);
    expect(markUndone(log, "e1")[1].undone).toBe(true);
  });
  it("allows undo only inside the window", () => {
    expect(canUndo(0, 9 * 60_000, 10)).toBe(true);
    expect(canUndo(0, 10 * 60_000, 10)).toBe(false);
  });
  it("types digits on the keypad up to the limit", () => {
    expect(pressKey("12", "3", 4)).toBe("123");
    expect(pressKey("1234", "5", 4)).toBe("1234");
    expect(pressKey("12", "back", 4)).toBe("1");
    expect(pressKey("12", "x", 4)).toBe("12");
  });
});
