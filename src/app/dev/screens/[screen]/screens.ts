export const SCREENS = ["join", "card", "card-double", "reward", "save", "staff-scan", "staff-stamp", "staff-reward", "staff-done", "till", "owner-today", "owner-customers", "owner-customer"] as const;
export type ScreenId = (typeof SCREENS)[number];
