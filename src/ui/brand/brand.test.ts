import { describe, expect, it } from "vitest";
import favicon from "../../../public/favicon.svg?raw";
import html from "../../../index.html?raw";
import { MARK_STAR_PATH, MARK_TAIL_PATH, markSvg } from "./mark";

describe("the AI Hustle logo", () => {
  it("is the favicon, drawn from the same shapes as the game's mark", () => {
    expect(favicon.trim()).toBe(markSvg({ idPrefix: "favicon" }));
  });

  it("is on the loading splash, with the same shapes", () => {
    expect(html).toContain(MARK_TAIL_PATH);
    expect(html).toContain(MARK_STAR_PATH);
  });

  it("names the game AI Hustle in the tab and the share previews, and nothing else", () => {
    expect(html).toContain("<title>AI Hustle</title>");
    expect(html).toMatch(/property="og:title" content="AI Hustle"/);
    expect(html).toMatch(/property="og:image" content="https:\/\/[^"]+\/og-image\.png"/);
    expect(html).not.toMatch(/AI Game|Bedroom Hustle/i);
  });
});
