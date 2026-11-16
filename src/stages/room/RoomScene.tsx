import { Application, Container, Graphics } from "pixi.js";
import { useEffect, useRef } from "react";

export interface SceneProps {
  /** Whether the character is working a gig. */
  working: boolean;
  /** How far along his gig is, from 0 to 1. */
  progress: number;
  /** Ids of the equipment owned, each drawn in the room. */
  equipmentIds: string[];
  /** Ids of the lifestyle items owned, each drawn in the room. */
  lifestyleOwned: string[];
}

/**
 * The isometric bedroom, in placeholder shapes. A read-only view: it draws
 * what it is given and never changes game state.
 */
export function RoomScene(props: SceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  latest.current = props;

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const app = new Application();
    let ready = false;
    let cancelled = false;
    let observer: ResizeObserver | undefined;

    void app
      .init({
        resizeTo: element,
        backgroundAlpha: 0,
        antialias: true,
        autoDensity: true,
        resolution: window.devicePixelRatio || 1,
      })
      .then(() => {
        ready = true;
        if (cancelled) {
          app.destroy(true, { children: true });
          return;
        }
        element.appendChild(app.canvas);
        // The scene's box can change size without the window doing so.
        observer = new ResizeObserver(() => app.queueResize());
        observer.observe(element);

        const room = new Container();
        const live = new Graphics();
        const equipment = new Graphics();
        let drawnEquipment = "";
        const lifestyle = new Graphics();
        let lifestyleDrawn = "";
        room.addChild(drawRoom(), equipment, live, lifestyle);
        app.stage.addChild(room);

        let seconds = 0;
        app.ticker.add((ticker) => {
          seconds += ticker.deltaMS / 1000;
          const scale = Math.min(
            app.screen.width / ROOM_WIDTH,
            app.screen.height / ROOM_HEIGHT,
          );
          room.scale.set(scale);
          room.position.set(app.screen.width / 2, (app.screen.height - ROOM_HEIGHT * scale) / 2);
          const equipmentKey = latest.current.equipmentIds.join(",");
          if (equipmentKey !== drawnEquipment) {
            drawnEquipment = equipmentKey;
            drawEquipment(equipment, latest.current.equipmentIds);
          }
          drawLive(live, latest.current, seconds);
          const lifestyleKey = latest.current.lifestyleOwned.join(",");
          if (lifestyleKey !== lifestyleDrawn) {
            lifestyleDrawn = lifestyleKey;
            drawLifestyle(lifestyle, latest.current.lifestyleOwned);
          }
        });
      })
      .catch((error: unknown) => {
        // No canvas support: the panels still work without the scene.
        console.error("The scene could not start", error);
      });

    return () => {
      cancelled = true;
      observer?.disconnect();
      if (ready) app.destroy(true, { children: true });
    };
  }, []);

  return <div ref={host} style={{ position: "absolute", inset: 0 }} />;
}

// The room is drawn in its own units, then scaled to fit the canvas.
// Origin is the far corner of the floor, at the top centre.
const UNIT = 26;
const FLOOR = 6;
const WALL = 3.6;
const ROOM_WIDTH = 2 * FLOOR * UNIT * 0.866 + 24;
const ROOM_HEIGHT = (WALL + FLOOR) * UNIT + 24;
const TOP = WALL * UNIT + 12;

type Point3 = [x: number, y: number, z: number];

/** Projects a room position (x to the right, y to the left, z up) to the screen. */
function iso([x, y, z]: Point3): [number, number] {
  return [(x - y) * UNIT * 0.866, TOP + (x + y) * UNIT * 0.5 - z * UNIT];
}

function face(g: Graphics, points: Point3[], color: number, alpha = 1): void {
  g.poly(points.flatMap(iso)).fill({ color, alpha });
}

/** A box seen from the front: its top and the two sides facing the viewer. */
function box(g: Graphics, from: Point3, size: Point3, color: number): void {
  const [x0, y0, z0] = from;
  const [x1, y1, z1] = [x0 + size[0], y0 + size[1], z0 + size[2]];
  face(g, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], color);
  face(g, [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], shade(color, 0.8));
  face(g, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], shade(color, 0.62));
}

function shade(color: number, factor: number): number {
  const channel = (shift: number) => Math.round(((color >> shift) & 0xff) * factor) << shift;
  return channel(16) | channel(8) | channel(0);
}

const DESK = { from: [1.4, 0.3, 0] as Point3, size: [3, 1.3, 1.1] as Point3 };
const SCREEN = { x0: 2.2, x1: 3.6, y: 0.75, z0: 1.3, z1: 2.25 };

function drawRoom(): Graphics {
  const g = new Graphics();
  // Walls and floor.
  face(g, [[0, 0, 0], [0, FLOOR, 0], [0, FLOOR, WALL], [0, 0, WALL]], 0x4a4370);
  face(g, [[0, 0, 0], [FLOOR, 0, 0], [FLOOR, 0, WALL], [0, 0, WALL]], 0x5a528a);
  face(g, [[0, 0, 0], [FLOOR, 0, 0], [FLOOR, FLOOR, 0], [0, FLOOR, 0]], 0x8a6f5a);
  // Window and poster.
  face(g, [[0, 2.2, 1.6], [0, 4, 1.6], [0, 4, 3], [0, 2.2, 3]], 0x9fd3ff);
  face(g, [[4.9, 0, 1.7], [5.6, 0, 1.7], [5.6, 0, 2.9], [4.9, 0, 2.9]], 0xff8fb1);
  // Rug, then the bed along the window wall.
  face(g, [[2, 2.6, 0.01], [4.6, 2.6, 0.01], [4.6, 4.8, 0.01], [2, 4.8, 0.01]], 0x6f8fd9);
  box(g, [0.1, 2.9, 0], [1.9, 3, 0.6], 0xd9d3ee);
  box(g, [0.25, 3.05, 0.6], [0.9, 0.7, 0.2], 0xffffff);
  // Desk against the far wall, monitor on top.
  box(g, DESK.from, DESK.size, 0xb98a5e);
  box(g, [SCREEN.x0 - 0.08, SCREEN.y - 0.14, 1.1], [SCREEN.x1 - SCREEN.x0 + 0.16, 0.14, 1.25], 0x2b2838);
  return g;
}

/** The parts that react to the character's work: the monitor and the character. */
function drawLive(g: Graphics, { working, progress }: SceneProps, seconds: number): void {
  g.clear();
  const { x0, x1, y, z0, z1 } = SCREEN;

  // Monitor: dark when idle, lit with the gig's progress when working.
  face(g, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], working ? 0x1d3b4f : 0x15131f);
  if (working) {
    const barTop = z0 + 0.38;
    const barEnd = x0 + 0.1 + (x1 - x0 - 0.2) * Math.min(Math.max(progress, 0), 1);
    face(g, [[x0 + 0.1, y, z0 + 0.2], [barEnd, y, z0 + 0.2], [barEnd, y, barTop], [x0 + 0.1, y, barTop]], 0x7cf2c2);
    const flicker = 0.25 + 0.15 * Math.sin(seconds * 9);
    face(g, [[x0 + 0.1, y, z1 - 0.3], [x1 - 0.5, y, z1 - 0.3], [x1 - 0.5, y, z1 - 0.15], [x0 + 0.1, y, z1 - 0.15]], 0xffffff, flicker);
  }

  // Chair and the character, sitting with his back to us. He bobs as he types.
  const bob = working ? Math.abs(Math.sin(seconds * 10)) * 0.05 : 0;
  box(g, [2.45, 2.0, 0], [0.9, 0.9, 0.55], 0x3a3550);
  box(g, [2.6, 2.1, 0.55 + bob], [0.6, 0.5, 0.85], 0x4fa3e0);
  box(g, [2.45, 2.75, 0.55], [0.9, 0.15, 1.0], 0x3a3550);
  const [headX, headY] = iso([2.9, 2.35, 1.75 + bob]);
  g.circle(headX, headY, UNIT * 0.33).fill(0xf2c79b);
}

// --- Equipment -------------------------------------------------------------
// Each owned item of the equipment ladder, as a placeholder shape. Drawn on
// its own layer, between the room and the character, and only when the
// owned set changes.

const EQUIPMENT_SHAPES: Record<string, (g: Graphics) => void> = {
  keyboard: (g) => {
    box(g, [2.45, 1.0, 1.1], [1.0, 0.35, 0.07], 0x2b2838);
    face(g, [[2.5, 1.05, 1.18], [3.4, 1.05, 1.18], [3.4, 1.3, 1.18], [2.5, 1.3, 1.18]], 0xff8fb1, 0.7);
  },
  monitor: (g) => {
    box(g, [3.8, 0.45, 1.1], [0.5, 0.14, 0.95], 0x2b2838);
    face(g, [[3.85, 0.6, 1.3], [4.25, 0.6, 1.3], [4.25, 0.6, 1.95], [3.85, 0.6, 1.95]], 0x1d3b4f);
  },
  laptop: (g) => {
    box(g, [1.55, 0.95, 1.1], [0.6, 0.45, 0.04], 0xc9c9d6);
    face(g, [[1.55, 0.95, 1.14], [2.15, 0.95, 1.14], [2.15, 0.95, 1.6], [1.55, 0.95, 1.6]], 0x9fd3ff);
  },
  gpu: (g) => {
    box(g, [0.35, 0.35, 0], [0.75, 0.6, 0.6], 0x3d3d4a);
    face(g, [[1.1, 0.45, 0.15], [1.1, 0.85, 0.15], [1.1, 0.85, 0.45], [1.1, 0.45, 0.45]], 0x7cf2c2);
  },
  rig: (g) => {
    box(g, [4.6, 0.35, 0], [0.75, 0.85, 1.55], 0x22202e);
    face(g, [[4.7, 1.2, 0.2], [5.25, 1.2, 0.2], [5.25, 1.2, 1.35], [4.7, 1.2, 1.35]], 0x6fd8ff, 0.55);
  },
};

function drawEquipment(g: Graphics, equipmentIds: string[]): void {
  g.clear();
  for (const id of equipmentIds) EQUIPMENT_SHAPES[id]?.(g);
}

// Lifestyle: one placeholder shape per owned item, drawn over the character so
// the gaming chair can cover the plain one. Kept apart from the rest of the
// room; the items sit where they do not hide him.

const LIFESTYLE_DRAWINGS: Record<string, (g: Graphics) => void> = {
  chair: (g) => {
    // A padded back with a headrest stripe, armrests and a wheeled base.
    box(g, [2.4, 2.75, 0.55], [1.0, 0.17, 1.0], 0xd94f4f);
    box(g, [2.55, 2.76, 1.2], [0.7, 0.17, 0.2], 0x2b2838);
    box(g, [2.35, 2.05, 0.75], [0.12, 0.75, 0.1], 0x2b2838);
    box(g, [3.33, 2.05, 0.75], [0.12, 0.75, 0.1], 0x2b2838);
    box(g, [2.3, 2.95, 0], [1.2, 0.12, 0.08], 0x2b2838);
  },
  coffee: (g) => {
    // A little table on the right, in front of the standing desk, with the
    // machine and a mug. Clear of the rig in the far corner.
    box(g, [5.0, 3.3, 0], [0.9, 0.8, 0.9], 0x7a5a42);
    box(g, [5.15, 3.4, 0.9], [0.5, 0.45, 0.7], 0x1f1d29);
    box(g, [5.25, 3.85, 0.9], [0.3, 0.05, 0.25], 0xc0c0c8);
    box(g, [5.7, 3.65, 0.9], [0.15, 0.15, 0.18], 0xffffff);
  },
  "standing-desk": (g) => {
    // A tall second desk by the bed, with a laptop open on it.
    box(g, [4.85, 2.3, 0], [0.1, 0.1, 1.5], 0x9aa0b0);
    box(g, [5.55, 2.3, 0], [0.1, 0.1, 1.5], 0x9aa0b0);
    box(g, [4.7, 2.1, 1.5], [1.1, 0.8, 0.1], 0xe6e1d6);
    box(g, [4.95, 2.35, 1.6], [0.6, 0.4, 0.04], 0x8a8fa0);
    face(g, [[4.95, 2.35, 1.64], [5.55, 2.35, 1.64], [5.55, 2.35, 2.05], [4.95, 2.35, 2.05]], 0x7cf2c2);
  },
  plant: (g) => {
    // A pot by the window, between the GPU and the bed, with a leafy, very
    // much alive top.
    box(g, [0.3, 1.55, 0], [0.5, 0.5, 0.5], 0xc56a3d);
    const [x, y] = iso([0.55, 1.8, 1.05]);
    g.circle(x, y, UNIT * 0.55).fill(0x3fae5a);
    g.circle(x - UNIT * 0.3, y + UNIT * 0.15, UNIT * 0.35).fill(0x5ccf72);
  },
  office: (g) => {
    // Packed boxes by the door and a key card on top: he is moving out.
    box(g, [4.5, 4.6, 0], [1.1, 1.0, 0.7], 0xc9a26b);
    box(g, [4.65, 4.75, 0.7], [0.8, 0.7, 0.55], 0xd8b47c);
    box(g, [4.85, 4.95, 1.25], [0.4, 0.25, 0.03], 0x7cf2c2);
  },
};

function drawLifestyle(g: Graphics, owned: string[]): void {
  g.clear();
  for (const id of owned) LIFESTYLE_DRAWINGS[id]?.(g);
}
