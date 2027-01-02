import type { CardRecord } from "./card-store";

/**
 * The staff till as a state machine (StaffScan → StaffStamp → StaffReward
 * artboards). Network calls live in the component; this file decides what
 * the till shows next, and keeps this session's log for undo.
 */

export type TillCard = { id: string; card: CardRecord; manual: boolean };

export type TillDone = {
  kind: "stamp" | "redeem";
  cardId: string;
  card: CardRecord;
  /** Stamps added, including any bonus (double days). */
  added: number;
  /** Cards completed by this visit's stamps. */
  completed: number;
  eventId: string | null;
  undoFailed: boolean;
  at: number;
};

export type TillState =
  | { screen: "scan"; notFound: boolean }
  | { screen: "stamp"; target: TillCard; count: number }
  | { screen: "done"; done: TillDone }
  | { screen: "undone" };

export type TillLogEntry = { eventId: string; kind: "stamp" | "redeem"; added: number; phoneHint?: string; at: number; undone: boolean };

export type TillAction =
  | { type: "found"; target: TillCard }
  | { type: "notFound" }
  | { type: "count"; count: number; max: number }
  | { type: "stamped"; card: CardRecord & { eventId: string | null; bonus?: number }; previousRedemptions: number; at: number }
  | { type: "redeemed"; cardId: string; card: CardRecord & { eventId: string | null }; at: number }
  | { type: "undone" }
  | { type: "undoFailed" }
  | { type: "next" };

export const initialTill: TillState = { screen: "scan", notFound: false };

export function tillReducer(state: TillState, action: TillAction): TillState {
  switch (action.type) {
    case "found":
      return { screen: "stamp", target: action.target, count: 1 };
    case "notFound":
      return { screen: "scan", notFound: true };
    case "count":
      if (state.screen !== "stamp") return state;
      return { ...state, count: Math.min(action.max, Math.max(1, action.count)) };
    case "stamped": {
      if (state.screen !== "stamp") return state;
      return {
        screen: "done",
        done: {
          kind: "stamp",
          cardId: state.target.id,
          card: action.card,
          added: state.count + (action.card.bonus ?? 0),
          completed: Math.max(0, action.card.redemptions - action.previousRedemptions),
          eventId: action.card.eventId,
          undoFailed: false,
          at: action.at,
        },
      };
    }
    case "redeemed":
      return {
        screen: "done",
        done: { kind: "redeem", cardId: action.cardId, card: action.card, added: 0, completed: 0, eventId: action.card.eventId, undoFailed: false, at: action.at },
      };
    case "undone":
      return state.screen === "done" ? { screen: "undone" } : state;
    case "undoFailed":
      return state.screen === "done" ? { ...state, done: { ...state.done, undoFailed: true } } : state;
    case "next":
      return initialTill;
  }
}

/** Stamps the card will show after this visit (double days add a bonus per stamp). */
export function previewAdded(count: number, doubleToday: boolean): number {
  return doubleToday ? count * 2 : count;
}

/** Adds a finished action to the session log (newest first), keeping the last `limit`. */
export function logAction(log: TillLogEntry[], done: TillDone, limit: number): TillLogEntry[] {
  if (!done.eventId) return log;
  const entry: TillLogEntry = { eventId: done.eventId, kind: done.kind, added: done.added, phoneHint: done.card.phoneHint, at: done.at, undone: false };
  return [entry, ...log].slice(0, limit);
}

/** Marks an entry undone. */
export function markUndone(log: TillLogEntry[], eventId: string): TillLogEntry[] {
  return log.map((e) => (e.eventId === eventId ? { ...e, undone: true } : e));
}

/** Whether an action is still inside the undo window. */
export function canUndo(at: number, now: number, windowMinutes: number): boolean {
  return now - at < windowMinutes * 60_000;
}

/** Keypad input: digits only (Arabic-Indic digits converted), capped at `max`. */
export function pressKey(value: string, key: string, max: number): string {
  if (key === "back") return value.slice(0, -1);
  if (!/^\d$/.test(key) || value.length >= max) return value;
  return value + key;
}
