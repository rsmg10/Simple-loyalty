import { describe, expect, it } from "vitest";
import { customerScreen } from "./customer-screen";

const fresh = {
  stampsEarned: 2,
  redemptions: 0,
  rewardsAvailable: 0,
  hasPhone: false,
  welcomeBonus: 2,
  joinSkipped: false,
  viewingStamps: false,
};

describe("customerScreen", () => {
  it("asks a brand-new card to save its phone", () => {
    expect(customerScreen(fresh)).toBe("join");
  });
  it("shows the card once the phone is saved or the customer skipped", () => {
    expect(customerScreen({ ...fresh, hasPhone: true })).toBe("card");
    expect(customerScreen({ ...fresh, joinSkipped: true })).toBe("card");
  });
  it("shows the card after the first real stamp", () => {
    expect(customerScreen({ ...fresh, stampsEarned: 3 })).toBe("card");
  });
  it("shows a waiting reward first, unless the customer asked for their stamps", () => {
    expect(customerScreen({ ...fresh, rewardsAvailable: 1 })).toBe("reward");
    expect(customerScreen({ ...fresh, rewardsAvailable: 1, viewingStamps: true })).toBe("card");
  });
  it("never shows join for a card that has redeemed before", () => {
    expect(customerScreen({ ...fresh, stampsEarned: 0, redemptions: 1 })).toBe("card");
  });
});
