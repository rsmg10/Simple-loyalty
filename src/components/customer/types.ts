/** What the customer screens need from the shop (GET /api/shop). */
export type CustomerShop = {
  name: string;
  /** Null: the default reward in the viewer's language. */
  rewardName: string | null;
  logoUrl: string | null;
  welcomeBonus: number;
  doubleStampsToday: boolean;
  appleWalletEnabled: boolean;
  googleWalletEnabled: boolean;
  emailRemindersEnabled: boolean;
};

/** What the customer screens need from the card (GET /api/cards/:id). */
export type CustomerCard = {
  stampsEarned: number;
  stampsRequired: number;
  redemptions: number;
  rewardsAvailable: number;
  phoneHint?: string;
  emailHint?: string;
};
