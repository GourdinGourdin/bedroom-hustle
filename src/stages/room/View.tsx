import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Scene3D } from "../../scene3d";
import { STAGE_ARRIVAL_EVENT } from "../../ui/stageArrival";
import type { StageArrivalDetail } from "../../ui/stageArrival";
import { formatPayout } from "../../ui/kit";
import type { StageViewProps } from "../types";
import { PULL_MS } from "./arrival";
import type { Arrival } from "./arrival";
import { ROOM_OPTIONS, setupRoom } from "./room3d";
import type { RoomData } from "./room3d";
import { ThreadControl } from "./ThreadControl";
import "./room.css";

/**
 * The arrival from the Screen stage: hold the camera on the computer screen
 * behind the stage card, pull out when the player starts the stage. With
 * reduced motion the room simply fades in.
 */
function useArrival(stageId: string, reducedMotion: boolean): { arrival: Arrival; fading: boolean } {
  const [arrival, setArrival] = useState<Arrival>({ phase: "none" });
  const [fading, setFading] = useState(false);
  useLayoutEffect(() => {
    const listen = (event: Event) => {
      const detail = (event as CustomEvent<StageArrivalDetail>).detail;
      if (detail.stageId !== stageId) return;
      if (detail.phase === "card") {
        if (detail.reducedMotion) return;
        detail.seeThrough = true;
        setArrival({ phase: "hold" });
      } else if (detail.reducedMotion) {
        setFading(true);
      } else {
        setArrival({ phase: "pull", since: performance.now() });
      }
    };
    window.addEventListener(STAGE_ARRIVAL_EVENT, listen);
    return () => window.removeEventListener(STAGE_ARRIVAL_EVENT, listen);
  }, [stageId]);
  useEffect(() => {
    if (arrival.phase !== "pull") return;
    const timer = setTimeout(() => setArrival({ phase: "none" }), PULL_MS + 100);
    return () => clearTimeout(timer);
  }, [arrival]);
  useEffect(() => {
    if (!fading) return;
    const timer = setTimeout(() => setFading(false), 700);
    return () => clearTimeout(timer);
  }, [fading]);
  return { arrival: reducedMotion && arrival.phase !== "none" ? { phase: "none" } : arrival, fading };
}

/**
 * The Room stage's view: the bedroom in lit low-poly 3D. Tapping anywhere in
 * the room speeds up the gig worked by hand. "Post a thread" sits in the
 * corner of the view; while a thread is live the room reacts.
 */
export function RoomView({ view, act, reducedMotion, signature, triggerSignature }: StageViewProps) {
  const ownedKey = [...view.equipment, ...view.lifestyle]
    .filter((item) => item.owned)
    .map((item) => item.id)
    .join(",");
  const agentsKey = view.gigs.map((gig) => gig.agentCount).join(",");
  const owned = useMemo(() => (ownedKey ? ownedKey.split(",") : []), [ownedKey]);
  const agents = useMemo(() => agentsKey.split(",").map(Number), [agentsKey]);
  const { arrival, fading } = useArrival(view.stage.id, reducedMotion);
  const thread = signature?.kind === "thread" ? signature : null;
  const gig = view.currentGig;
  const data: RoomData = {
    owned,
    agents,
    working: gig !== null,
    progress: gig?.progress ?? 0,
    prompt: gig?.name ?? "",
    payout: gig ? `+${formatPayout(gig.payout)}` : "",
    thread: { live: thread?.active ?? false, left: thread && thread.active ? thread.activeRemainingSeconds / thread.durationSeconds : 0 },
    arrival,
  };
  return (
    <div className="stage-view" data-arriving={fading || undefined} onPointerDown={() => act({ type: "tap" })}>
      <Scene3D data={data} options={ROOM_OPTIONS} setup={setupRoom} reducedMotion={reducedMotion}>
        {thread && arrival.phase === "none" && <ThreadControl thread={thread} onPost={triggerSignature} />}
      </Scene3D>
    </div>
  );
}
