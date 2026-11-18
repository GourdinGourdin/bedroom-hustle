/*
 * Where the player dragged things on the desktop: the Claude window and the
 * icons. Kept in this browser under its own key, apart from the game save,
 * and checked on load. Phone-sized and wider desktops lay out differently,
 * so each keeps its own positions.
 */

/** The desktop's two layouts; the stylesheet switches at the same width. */
export type LayoutKind = "wide" | "narrow";

/** The widest desktop that still gets the phone layout (matches the screen.css container query). */
export const NARROW_MAX_WIDTH = 520;

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  w: number;
  h: number;
}

/** A box on the desktop, in pixels from its top-left corner. */
export interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Positions by item id (top-left corner on the desktop), one map per layout. */
export type DesktopLayout = Record<LayoutKind, Record<string, Point>>;

/** The browser storage key: its own, never the game save's. */
export const LAYOUT_KEY = "ai-game.screen-desktop";
const LAYOUT_VERSION = 1;

/** Item ids are short names like "claude" or "icon-casino". */
const ID_PATTERN = /^[a-z0-9-]{1,40}$/;
/** Anything further out than this is no desktop position. */
const FAR = 20000;

/** Pointer travel, in pixels, before a press becomes a drag (a finger wobbles more than a mouse). */
export function dragThreshold(pointerType: string): number {
  return pointerType === "mouse" ? 4 : 8;
}

export function layoutKind(desktopWidth: number): LayoutKind {
  return desktopWidth <= NARROW_MAX_WIDTH ? "narrow" : "wide";
}

export function emptyLayout(): DesktopLayout {
  return { wide: {}, narrow: {} };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readPositions(value: unknown): Record<string, Point> {
  const positions: Record<string, Point> = {};
  if (!isRecord(value)) return positions;
  for (const [id, point] of Object.entries(value)) {
    if (!ID_PATTERN.test(id) || !isRecord(point)) continue;
    const { x, y } = point;
    if (typeof x !== "number" || typeof y !== "number") continue;
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > FAR || y > FAR) continue;
    positions[id] = { x: Math.round(x), y: Math.round(y) };
  }
  return positions;
}

/**
 * Reads a stored layout. Missing, corrupt or other-version text gives an
 * empty layout (everything where it starts); a bad entry is dropped alone.
 */
export function parseLayout(text: string | null): DesktopLayout {
  if (!text) return emptyLayout();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return emptyLayout();
  }
  if (!isRecord(data) || data.version !== LAYOUT_VERSION) return emptyLayout();
  return { wide: readPositions(data.wide), narrow: readPositions(data.narrow) };
}

export function serializeLayout(layout: DesktopLayout): string {
  return JSON.stringify({ version: LAYOUT_VERSION, ...layout });
}

/**
 * Where an item of `size` at `point` shows inside `bounds`: moved in as
 * little as needed so all of it is in view. Null when it is too big to fit
 * at all, so the caller puts it back where it starts.
 */
export function placeInside(point: Point, size: Size, bounds: Bounds): Point | null {
  const room = { w: bounds.right - bounds.left, h: bounds.bottom - bounds.top };
  if (size.w > room.w + 0.5 || size.h > room.h + 0.5) return null;
  return {
    x: Math.round(Math.min(Math.max(point.x, bounds.left), bounds.right - size.w)),
    y: Math.round(Math.min(Math.max(point.y, bounds.top), bounds.bottom - size.h)),
  };
}

/** The layout with one item's position set for one layout kind. */
export function withPosition(layout: DesktopLayout, kind: LayoutKind, id: string, point: Point): DesktopLayout {
  return { ...layout, [kind]: { ...layout[kind], [id]: { x: Math.round(point.x), y: Math.round(point.y) } } };
}
