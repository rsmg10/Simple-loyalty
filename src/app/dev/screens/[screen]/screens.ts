export const SCREENS = ["join", "card", "card-double", "reward", "save", "staff-scan", "staff-stamp", "staff-reward", "staff-done", "till", "owner-today", "owner-customers", "owner-customer", "owner-offers", "owner-double", "owner-reward", "owner-shop", "owner-design", "owner-staff", "owner-more"] as const;
export type ScreenId = (typeof SCREENS)[number];
