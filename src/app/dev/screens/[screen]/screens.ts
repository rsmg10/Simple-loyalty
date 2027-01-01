export const SCREENS = ["join", "card", "card-double", "reward", "save"] as const;
export type ScreenId = (typeof SCREENS)[number];
