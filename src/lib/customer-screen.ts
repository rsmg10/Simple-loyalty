/**
 * Which customer screen the card page shows (see the Main, Card and Reward
 * artboards):
 *  - reward: a reward is waiting to be served, unless the customer chose to
 *    look at their stamps instead.
 *  - join: a brand-new card (only the welcome stamps, nothing redeemed, no
 *    phone saved) whose owner hasn't skipped saving it yet.
 *  - card: everything else.
 */
export type CustomerScreen = "join" | "card" | "reward";

export function customerScreen(input: {
  stampsEarned: number;
  redemptions: number;
  rewardsAvailable: number;
  hasPhone: boolean;
  welcomeBonus: number;
  joinSkipped: boolean;
  viewingStamps: boolean;
}): CustomerScreen {
  if (input.rewardsAvailable > 0 && !input.viewingStamps) return "reward";
  const isNew = input.stampsEarned <= input.welcomeBonus && input.redemptions === 0 && input.rewardsAvailable === 0;
  if (isNew && !input.hasPhone && !input.joinSkipped) return "join";
  return "card";
}
