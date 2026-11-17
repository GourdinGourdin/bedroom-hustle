import { describe, expect, it } from "vitest";
import * as sharedIcons from "../art/icons";
import type { PixelSprite } from "../art/sprite";
import type { ReviewBalance } from "../rules/rules";
import { gameBalance } from "./gameBalance";
import { allStages } from "./registry";
import { emblem as officeEmblem, icons as officeIcons } from "./office/icons";
import { emblem as roomEmblem, icons as roomIcons } from "./room/icons";
import { claudeAppIcon, emblem as screenEmblem, icons as screenIcons } from "./screen/icons";
import { emblem as worldEmblem, icons as worldIcons } from "./world/icons";

describe("the game balance", () => {
  it("plays Screen, Room, Rat Race, Office, World and Universe in that order", () => {
    expect(gameBalance.stages.map((stage) => stage.name)).toEqual(["Screen", "Room", "Rat Race", "Office", "World", "Universe"]);
  });

  it("has a stage definition registered for every stage, in the same order", () => {
    expect(allStages().map((stage) => stage.id)).toEqual(gameBalance.stages.map((stage) => stage.id));
    for (const stage of allStages()) expect(stage.balance).toBe(gameBalance.stages.find((s) => s.id === stage.id));
  });

  it("doubles a gig's speed at 10, 25, 50 and 100 of its automation", () => {
    expect(gameBalance.milestones).toEqual({ counts: [10, 25, 50, 100], speedMultiplier: 2 });
  });

  it("calls the Rat Race's automation GPUs and the Universe's Fleets", () => {
    const automation = Object.fromEntries(gameBalance.stages.map((stage) => [stage.id, stage.labels.automation]));
    expect(automation).toMatchObject({ ratrace: "GPUs", universe: "Fleets" });
  });

  it("gives each stage its own signature mechanic", () => {
    const kinds = gameBalance.stages.map((stage) => stage.signature?.kind);
    expect(kinds).toEqual(["casino", "thread", "review", "funding", "headline", "anomaly"]);
  });

  it("times each signature mechanic as the spec says where it names numbers", () => {
    const mechanics = gameBalance.stages.map((stage) => stage.signature);
    const thread = mechanics.find((m) => m?.kind === "thread");
    expect(thread).toMatchObject({ durationSeconds: 30, incomeMultiplier: 2 });
    const review = mechanics.find((m): m is ReviewBalance => m?.kind === "review");
    expect(review?.intervalSeconds).toBe(180);
    expect(review?.grades.map((grade) => [grade.name, grade.bonusSeconds])).toEqual([
      ["Needs improvement", 30],
      ["Meets expectations", 60],
      ["Exceeds expectations", 120],
    ]);
    const thresholds = review?.grades.map((grade) => grade.handGigs) ?? [];
    expect(thresholds[0]).toBe(0);
    expect([...thresholds].sort((a, b) => a - b)).toEqual(thresholds);
    expect(new Set(thresholds).size).toBe(thresholds.length);
  });

  it("gives every signature mechanic positive times and amounts, and chances between 0 and 1", () => {
    for (const stage of gameBalance.stages) {
      for (const [key, value] of Object.entries(stage.signature ?? {})) {
        if (typeof value !== "number") continue;
        if (key === "freezeChance") {
          expect(value).toBeGreaterThanOrEqual(0);
          expect(value).toBeLessThanOrEqual(1);
        } else {
          expect(value, `${stage.id} ${key}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("caps offline earnings at two hours", () => {
    expect(gameBalance.offlineCapSeconds).toBe(2 * 60 * 60);
  });

  describe.each(gameBalance.stages.map((stage) => [stage.id, stage] as const))("the %s stage", (_id, stage) => {
    it("has five to seven gigs, each slower and better paid than the one before, the first one free", () => {
      expect(stage.gigs.length).toBeGreaterThanOrEqual(5);
      expect(stage.gigs.length).toBeLessThanOrEqual(7);
      expect(stage.gigs[0]?.unlockPrice).toBe(0);
      stage.gigs.slice(1).forEach((gig, i) => {
        const previous = stage.gigs[i]!;
        expect(gig.durationSeconds).toBeGreaterThan(previous.durationSeconds);
        expect(gig.payout).toBeGreaterThan(previous.payout);
        expect(gig.unlockPrice).toBeGreaterThan(previous.unlockPrice);
      });
    });

    it("has skills that affect only its own gigs", () => {
      const gigIds = stage.gigs.map((gig) => gig.id);
      expect(stage.skills.length).toBeGreaterThan(0);
      for (const skill of stage.skills) {
        expect(skill.costGrowth).toBeGreaterThan(1);
        for (const id of skill.affects) expect(gigIds).toContain(id);
      }
    });

    it("has an equipment ladder where each item costs more and is faster than the one before", () => {
      expect(stage.equipment[0]!.speedMultiplier).toBeGreaterThan(1);
      stage.equipment.slice(1).forEach((item, i) => {
        expect(item.price).toBeGreaterThan(stage.equipment[i]!.price);
        expect(item.speedMultiplier).toBeGreaterThan(stage.equipment[i]!.speedMultiplier);
      });
    });

    it("has a lifestyle ladder rising in price, ending in the stage goal", () => {
      expect(stage.lifestyle.length).toBeGreaterThanOrEqual(2);
      stage.lifestyle.slice(1).forEach((item, i) => expect(item.price).toBeGreaterThan(stage.lifestyle[i]!.price));
    });

    it("uses each item id once, so icons can be looked up by id", () => {
      const ids = [...stage.gigs, ...stage.skills, ...stage.equipment, ...stage.lifestyle].map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it("has every label filled in", () => {
      for (const label of Object.values(stage.labels)) expect(label.trim()).not.toBe("");
    });
  });

  it("ends every stage with the goal the spec names", () => {
    const goals = gameBalance.stages.map((stage) => stage.lifestyle.at(-1)?.name);
    expect(goals).toEqual([
      "Set up a real desk",
      "Accept the lab's offer",
      "Quit and found your startup",
      "IPO",
      "Too big to regulate",
      "Simulate a guy learning AI in his bedroom",
    ]);
  });
});

describe("pixel art", () => {
  const stageIconSets = { screen: screenIcons, room: roomIcons, office: officeIcons, world: worldIcons };
  const sprites: [string, PixelSprite][] = [
    ...Object.entries(sharedIcons),
    ["screen emblem", screenEmblem],
    ["room emblem", roomEmblem],
    ["office emblem", officeEmblem],
    ["world emblem", worldEmblem],
    ["claude app icon", claudeAppIcon],
    ...Object.entries(stageIconSets).flatMap(([stage, set]) =>
      Object.entries(set).map(([id, sprite]) => [`${stage} ${id}`, sprite] as [string, PixelSprite]),
    ),
  ];

  it.each(sprites)("%s is a 16x16 icon", (_name, sprite) => {
    expect(sprite.rows).toHaveLength(16);
    for (const row of sprite.rows) expect(row).toHaveLength(16);
  });

  it("only has icons for items its stage has", () => {
    for (const stage of gameBalance.stages) {
      const ids = new Set([...stage.gigs, ...stage.skills, ...stage.equipment, ...stage.lifestyle].map((item) => item.id));
      const set: Record<string, PixelSprite> = stageIconSets[stage.id as keyof typeof stageIconSets] ?? {};
      for (const id of Object.keys(set)) expect(ids).toContain(id);
    }
  });
});
