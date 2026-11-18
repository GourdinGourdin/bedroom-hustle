import { describe, expect, it } from "vitest";
import { dragThreshold, emptyLayout, layoutKind, parseLayout, placeInside, serializeLayout, withPosition } from "./layout";

describe("desktop layout storage", () => {
  it("reads back what it wrote", () => {
    const layout = withPosition(withPosition(emptyLayout(), "wide", "claude", { x: 120.4, y: 40 }), "narrow", "icon-casino", { x: 4, y: 300 });
    expect(parseLayout(serializeLayout(layout))).toEqual({
      wide: { claude: { x: 120, y: 40 } },
      narrow: { "icon-casino": { x: 4, y: 300 } },
    });
  });

  it("starts empty from missing, corrupt or other-version text", () => {
    expect(parseLayout(null)).toEqual(emptyLayout());
    expect(parseLayout("{not json")).toEqual(emptyLayout());
    expect(parseLayout("[]")).toEqual(emptyLayout());
    expect(parseLayout(JSON.stringify({ version: 2, wide: { claude: { x: 1, y: 1 } } }))).toEqual(emptyLayout());
  });

  it("drops bad entries one by one and keeps the good ones", () => {
    const text = JSON.stringify({
      version: 1,
      wide: {
        claude: { x: 10, y: 20 },
        "bad id!": { x: 1, y: 1 },
        nan: { x: "3", y: 1 },
        off: { x: -50, y: 10 },
        far: { x: 1e9, y: 10 },
        none: null,
      },
      narrow: "nope",
    });
    expect(parseLayout(text)).toEqual({ wide: { claude: { x: 10, y: 20 } }, narrow: {} });
  });
});

describe("keeping things on the desktop", () => {
  const desk = { left: 0, top: 0, right: 800, bottom: 600 };

  it("leaves a position inside the desktop as it is", () => {
    expect(placeInside({ x: 100, y: 50 }, { w: 84, h: 90 }, desk)).toEqual({ x: 100, y: 50 });
  });

  it("pulls anything over an edge back fully into view", () => {
    expect(placeInside({ x: 780, y: 590 }, { w: 84, h: 90 }, desk)).toEqual({ x: 716, y: 510 });
    expect(placeInside({ x: -40, y: -10 }, { w: 84, h: 90 }, desk)).toEqual({ x: 0, y: 0 });
  });

  it("gives up on an item too big for the desktop, so it goes back where it starts", () => {
    expect(placeInside({ x: 0, y: 0 }, { w: 900, h: 100 }, desk)).toBeNull();
    expect(placeInside({ x: 0, y: 0 }, { w: 100, h: 700 }, desk)).toBeNull();
  });

  it("can lock an axis with a bounds box exactly as wide as the item", () => {
    expect(placeInside({ x: 300, y: 200 }, { w: 60, h: 70 }, { left: 4, top: 0, right: 64, bottom: 600 })).toEqual({ x: 4, y: 200 });
  });
});

describe("layout kinds and drag feel", () => {
  it("uses the phone layout up to 520 pixels wide, like the stylesheet", () => {
    expect(layoutKind(390)).toBe("narrow");
    expect(layoutKind(520)).toBe("narrow");
    expect(layoutKind(521)).toBe("wide");
  });

  it("needs a bigger move from a finger than from a mouse before a press becomes a drag", () => {
    expect(dragThreshold("mouse")).toBeLessThan(dragThreshold("touch"));
  });
});
