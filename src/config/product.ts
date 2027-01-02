/**
 * PRODUCT RULES: the single source of truth for every business decision.
 *
 * How many stamps a card can need, how long staff can undo, when a customer
 * counts as "gone quiet", plan limits and prices: each is defined here once
 * and imported wherever it is used (API routes, screens, reports). Never
 * repeat one of these numbers in another file; import it from here.
 *
 * Visual decisions (colours, type, spacing, motion) live in
 * src/design/tokens.ts. Words live in src/lib/i18n/messages.ts.
 * Values stored per shop in the database (a shop's own reward, stamp count,
 * promotions) are settings; the numbers here are their defaults and limits.
 */

export const product = {
  stamps: {
    /** Stamps a new shop's card needs until the owner changes it. */
    defaultRequired: 10,
    /** Range an owner can choose in setup and settings. */
    minRequired: 3,
    maxRequired: 20,
    /** Most stamps staff can add for one purchase. */
    maxPerVisit: 10,
  },

  reward: {
    /** Longest reward name ("free cappuccino"), in characters. */
    maxNameLength: 40,
  },

  promotions: {
    /** Extra stamps a customer can get on their first visit. */
    maxWelcomeBonus: 3,
    /** Welcome stamps when an owner turns the offer on (the canvas suggests two). */
    suggestedWelcomeBonus: 2,
  },

  calendar: {
    /** Day the week starts on in day pickers (0 = Sunday). Libya's week starts on Saturday. */
    weekStartsOn: 6,
  },

  staff: {
    /** How long staff can undo a stamp or reward. */
    undoWindowMinutes: 10,
    /** How long a staff login on the till lasts. */
    sessionHours: 12,
  },

  customers: {
    /** A regular who has not visited for this long is "gone quiet". */
    lapsedAfterDays: 30,
    /** "Active" on the dashboard: stamped within this many days. */
    activeWindowDays: 30,
    /** Events shown in one customer's history. */
    historyLimit: 20,
  },

  reports: {
    /** Weeks in the dashboard's visits chart. */
    trendWeeks: 8,
  },

  branding: {
    /** Largest logo upload, in bytes, and the square size it is resized to. */
    maxLogoBytes: 150 * 1024,
    logoSizePx: 256,
  },

  plans: {
    /** Customers a free shop can see and message. Stamping is never limited. */
    freeCustomerLimit: 50,
    /** Pro price in Libyan dinars. */
    proMonthlyLyd: 75,
    proYearlyLyd: 750,
  },
} as const;
