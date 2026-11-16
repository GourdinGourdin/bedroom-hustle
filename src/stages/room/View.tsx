import { useMemo } from "react";
import { PixelScene } from "../../art";
import type { StageViewProps } from "../types";
import { ROOM_HEIGHT, ROOM_WIDTH, setupRoom } from "./scene";
import type { RoomSceneData } from "./scene";

/**
 * The Room stage's view: the bedroom in isometric pixel art. Tapping anywhere
 * in the room speeds up the gig worked by hand.
 */
export function RoomView({ view, act, reducedMotion }: StageViewProps) {
  const ownedKey = [...view.equipment, ...view.lifestyle]
    .filter((item) => item.owned)
    .map((item) => item.id)
    .join(",");
  const agentsKey = view.gigs.map((gig) => gig.agentCount).join(",");
  const owned = useMemo(() => (ownedKey ? ownedKey.split(",") : []), [ownedKey]);
  const agents = useMemo(() => agentsKey.split(",").map(Number), [agentsKey]);
  const data: RoomSceneData = {
    working: view.currentGig !== null,
    progress: view.currentGig?.progress ?? 0,
    owned,
    agents,
    reducedMotion,
  };
  return (
    <div style={{ position: "absolute", inset: 0 }} onPointerDown={() => act({ type: "tap" })}>
      <PixelScene width={ROOM_WIDTH} height={ROOM_HEIGHT} background="var(--c-ink1)" data={data} setup={setupRoom} />
    </div>
  );
}
