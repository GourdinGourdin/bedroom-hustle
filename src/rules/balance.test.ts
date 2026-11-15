import { describe, expect, it } from "vitest";
import { balance } from "./balance";

describe("the bedroom balance table", () => {
  it("has five gigs, each slower and better paid than the one before", () => {
    const gigs = balance.gigs;
    expect(gigs).toHaveLength(5);
    gigs.slice(1).forEach((gig, i) => {
      const previous = gigs[i]!;
      expect(gig.durationSeconds).toBeGreaterThan(previous.durationSeconds);
      expect(gig.payout).toBeGreaterThan(previous.payout);
      expect(gig.unlockPrice).toBeGreaterThan(previous.unlockPrice);
    });
  });

  it("leaves the first gig free so a new player can start earning", () => {
    expect(balance.gigs[0]?.unlockPrice).toBe(0);
  });

  it("has Prompting, Coding and Sales, with Sales raising every gig a little", () => {
    const gigIds = balance.gigs.map((gig) => gig.id);
    const byId = Object.fromEntries(balance.skills.map((skill) => [skill.id, skill]));
    expect(Object.keys(byId)).toEqual(["prompting", "coding", "sales"]);
    expect(byId.prompting?.affects).toEqual(["blog", "logo"]);
    expect(byId.coding?.affects).toEqual(["chatbot", "spreadsheet", "wrapper"]);
    expect(byId.sales?.affects).toEqual(gigIds);
    expect(byId.sales!.payoutBoostPerLevel).toBeLessThan(byId.prompting!.payoutBoostPerLevel);
    balance.skills.forEach((skill) => expect(skill.costGrowth).toBeGreaterThan(1));
  });

  it("has an equipment ladder where each item costs more and is faster than the one before", () => {
    const ladder = balance.equipment;
    expect(ladder.length).toBeGreaterThan(0);
    expect(ladder[0]!.speedMultiplier).toBeGreaterThan(1);
    ladder.slice(1).forEach((item, i) => {
      const previous = ladder[i]!;
      expect(item.price).toBeGreaterThan(previous.price);
      expect(item.speedMultiplier).toBeGreaterThan(previous.speedMultiplier);
    });
  });

  it("has about five lifestyle items, rising in price, ending with the co-working desk", () => {
    const items = balance.lifestyle;
    expect(items.length).toBeGreaterThanOrEqual(4);
    items.slice(1).forEach((item, i) => expect(item.price).toBeGreaterThan(items[i]!.price));
    expect(items.at(-1)?.name).toBe("Rent a co-working desk");
  });

  it("caps offline earnings at two hours", () => {
    expect(balance.offlineCapSeconds).toBe(2 * 60 * 60);
  });
});
