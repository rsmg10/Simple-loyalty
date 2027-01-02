export const SCREENS = ["join", "card", "card-double", "reward", "save", "staff-scan", "staff-stamp", "staff-reward", "staff-done", "till"] as const;
export type ScreenId = (typeof SCREENS)[number];
