import { useMemo } from "react";
import { Scene3D } from "../../scene3d";
import { formatPayout } from "../../ui/kit";
import type { StageViewProps } from "../types";
import { ROOM_OPTIONS, setupRoom } from "./room3d";
import type { RoomData } from "./room3d";

/**
 * The Room stage's view: the bedroom in lit low-poly 3D. Tapping anywhere in
 * the room speeds up the gig worked by hand.
 */
export function RoomView({ view, act, reducedMotion }: StageViewProps) {
  const ownedKey = [...view.equipment, ...view.lifestyle]
    .filter((item) => item.owned)
    .map((item) => item.id)
    .join(",");
  const agentsKey = view.gigs.map((gig) => gig.agentCount).join(",");
  const owned = useMemo(() => (ownedKey ? ownedKey.split(",") : []), [ownedKey]);
  const agents = useMemo(() => agentsKey.split(",").map(Number), [agentsKey]);
  const gig = view.currentGig;
  const data: RoomData = {
    owned,
    agents,
    working: gig !== null,
    progress: gig?.progress ?? 0,
    prompt: gig?.name ?? "",
    payout: gig ? `+${formatPayout(gig.payout)}` : "",
  };
  return (
    <div className="stage-view" onPointerDown={() => act({ type: "tap" })}>
      <Scene3D data={data} options={ROOM_OPTIONS} setup={setupRoom} reducedMotion={reducedMotion} />
    </div>
  );
}
