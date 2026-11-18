import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent, RefObject } from "react";
import { LAYOUT_KEY, dragThreshold, emptyLayout, layoutKind, parseLayout, placeInside, serializeLayout, withPosition } from "./layout";
import type { Bounds, DesktopLayout, LayoutKind, Point, Size } from "./layout";

/*
 * Drag-and-drop for the desktop: icons and windows move like on a real
 * computer. Each item stays in the page's normal layout (its "home") and is
 * shifted with the CSS `translate` property, written straight to the
 * element, so dragging never re-renders the game. Positions are saved on
 * drop and put back, kept inside the desktop, on every render and resize.
 */

/** How an item may move: windows anywhere on the desktop, icons only up and down on a phone. */
export type DragRole = "window" | "icon";

export interface DragOptions {
  /** Called once the press turns into a drag. */
  onStart?: () => void;
  /** Called on release when the press never became a drag: a plain click on a handle. */
  onTap?: () => void;
}

interface Item {
  el: HTMLElement;
  role: DragRole;
  /** The translate last written, to skip writing the same value again. */
  shown: string;
}

/** How long after a drop a click is taken to belong to the drag and swallowed. */
const CLICK_AFTER_DROP_MS = 400;

function readLayout(): DesktopLayout {
  try {
    return parseLayout(localStorage.getItem(LAYOUT_KEY));
  } catch {
    return emptyLayout();
  }
}

function writeLayout(layout: DesktopLayout): void {
  try {
    localStorage.setItem(LAYOUT_KEY, serializeLayout(layout));
  } catch {
    // Storage blocked or full: the layout lasts until reload.
  }
}

/** Where an element sits on the desktop without any translate, and its size; null when not shown. */
function home(el: HTMLElement, desktop: HTMLElement): (Point & Size) | null {
  if (el.offsetWidth === 0 && el.offsetHeight === 0) return null;
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== desktop) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  if (node !== desktop) return null;
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

export interface DesktopDrag {
  /** A ref for a draggable item. Stable per id and role. */
  itemRef: (id: string, role: DragRole) => (el: HTMLElement | null) => void;
  /** Starts a possible drag of item `id` from a pointer press on it (or on its handle). */
  press: (id: string, event: ReactPointerEvent, options?: DragOptions) => void;
  /** Puts every item back where it starts, in the current layout. */
  tidy: () => void;
}

export function useDesktopDrag(desktopRef: RefObject<HTMLElement | null>): DesktopDrag {
  const layout = useRef<DesktopLayout>(readLayout());
  const items = useRef(new Map<string, Item>());
  const refs = useRef(new Map<string, (el: HTMLElement | null) => void>());
  /** The item being dragged; it is not re-placed by renders until dropped. */
  const dragging = useRef<string | null>(null);
  const cleanup = useRef<(() => void) | null>(null);

  const kind = (): LayoutKind => layoutKind(desktopRef.current?.clientWidth ?? 1024);

  const boundsFor = (role: DragRole, at: Point & Size, desktop: HTMLElement): Bounds => {
    const all = { left: 0, top: 0, right: desktop.clientWidth, bottom: desktop.clientHeight };
    // On a phone the icons keep to their column: they can be reordered, not lost behind the window.
    if (role === "icon" && kind() === "narrow") return { ...all, left: at.x, right: at.x + at.w };
    return all;
  };

  const show = (item: Item, translate: string) => {
    if (item.shown === translate) return;
    item.shown = translate;
    item.el.style.translate = translate;
  };

  /** Puts one item where the layout says, kept inside the desktop; home if it has no place or cannot fit. */
  const place = useCallback((id: string) => {
    const item = items.current.get(id);
    const desktop = desktopRef.current;
    if (!item || !desktop || dragging.current === id) return;
    const saved = layout.current[kind()][id];
    const at = saved && home(item.el, desktop);
    const spot = saved && at ? placeInside(saved, at, boundsFor(item.role, at, desktop)) : null;
    show(item, spot && at && (spot.x !== at.x || spot.y !== at.y) ? `${spot.x - at.x}px ${spot.y - at.y}px` : "");
  }, []);

  const placeAll = useCallback(() => {
    for (const id of items.current.keys()) place(id);
  }, [place]);

  // Every render may move an item's home (a window minimised, a new icon): re-place everything.
  useLayoutEffect(placeAll);

  useEffect(() => {
    const desktop = desktopRef.current;
    if (!desktop) return;
    const observer = new ResizeObserver(() => placeAll());
    observer.observe(desktop);
    return () => observer.disconnect();
  }, [desktopRef, placeAll]);

  useEffect(() => () => cleanup.current?.(), []);

  const itemRef = useCallback((id: string, role: DragRole) => {
    const key = `${id}:${role}`;
    let ref = refs.current.get(key);
    if (!ref) {
      ref = (el: HTMLElement | null) => {
        if (el) {
          items.current.set(id, { el, role, shown: el.style.translate });
          place(id);
        } else if (items.current.get(id)?.role === role) {
          items.current.delete(id);
        }
      };
      refs.current.set(key, ref);
    }
    return ref;
  }, [place]);

  const press = useCallback((id: string, event: ReactPointerEvent, options: DragOptions = {}) => {
    const item = items.current.get(id);
    const desktop = desktopRef.current;
    if (!item || !desktop || dragging.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const at = home(item.el, desktop);
    if (!at) return;
    const pointerId = event.pointerId;
    const startX = event.clientX;
    const startY = event.clientY;
    const threshold = dragThreshold(event.pointerType);
    // Where the item shows now: its home plus the translate on it.
    const box = item.el.getBoundingClientRect();
    const deskBox = desktop.getBoundingClientRect();
    const from = { x: box.left - deskBox.left, y: box.top - deskBox.top };
    const bounds = boundsFor(item.role, at, desktop);
    let moved = false;
    let last: Point = from;

    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved) {
        if (Math.hypot(dx, dy) < threshold) return;
        moved = true;
        dragging.current = id;
        item.el.dataset.dragging = "";
        options.onStart?.();
      }
      e.preventDefault();
      last = placeInside({ x: from.x + dx, y: from.y + dy }, at, bounds) ?? at;
      show(item, `${last.x - at.x}px ${last.y - at.y}px`);
    };

    const end = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      stop();
      if (!moved) {
        if (e.type === "pointerup") options.onTap?.();
        return;
      }
      if (e.type === "pointerup") {
        layout.current = withPosition(layout.current, kind(), id, last);
        writeLayout(layout.current);
        swallowNextClick();
      }
      place(id);
    };

    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (dragging.current === id) dragging.current = null;
      delete item.el.dataset.dragging;
      cleanup.current = null;
    };

    cleanup.current?.();
    cleanup.current = stop;
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }, [place]);

  const tidy = useCallback(() => {
    layout.current = { ...layout.current, [kind()]: {} };
    writeLayout(layout.current);
    placeAll();
  }, [placeAll]);

  return { itemRef, press, tidy };
}

/** A drop ends with a click on whatever was dragged; that click is not a click. */
function swallowNextClick(): void {
  const swallow = (event: MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    window.removeEventListener("click", swallow, true);
  };
  window.addEventListener("click", swallow, true);
  setTimeout(() => window.removeEventListener("click", swallow, true), CLICK_AFTER_DROP_MS);
}
