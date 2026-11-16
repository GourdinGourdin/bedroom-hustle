import type { StageViewProps } from "../types";
import { RoomScene } from "./RoomScene";

/**
 * The Room stage's view: version one's bedroom, moved here unchanged. Tapping
 * anywhere in the room speeds up the gig worked by hand.
 */
export function RoomView({ view, act }: StageViewProps) {
  return (
    <div className="room-view" style={{ position: "absolute", inset: 0, background: "var(--c-ink1)" }} onPointerDown={() => act({ type: "tap" })}>
      <RoomScene
        working={view.currentGig !== null}
        progress={view.currentGig?.progress ?? 0}
        equipmentIds={view.equipment.filter((item) => item.owned).map((item) => item.id)}
        lifestyleOwned={view.lifestyle.filter((item) => item.owned).map((item) => item.id)}
      />
    </div>
  );
}
