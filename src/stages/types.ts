import type { ComponentType } from "react";
import type { IconDef } from "../ui/icons";
import type { Action, GameView, SignatureView, StageBalance } from "../rules/rules";

/**
 * What the shell gives a stage's view. The view draws the stage from `view`
 * and sends the player's actions with `act`; it holds no game state of its
 * own beyond what it needs to animate.
 */
export interface StageViewProps {
  /**
   * Everything the player can see, for the stage being played. The parts a
   * view usually needs:
   * - `view.currentGig`: the gig worked by hand, with `progress` from 0 to 1
   * - `view.gigs`: every gig, with `unlocked`, `agentCount` (automation owned
   *   for that gig) and `agentProgress`
   * - `view.equipment` / `view.lifestyle`: each item with `owned`
   * - `view.skills`: each skill with `level`
   * - `view.money`, `view.stage.labels`, `view.stats`
   * - `view.signature`: the stage's signature mechanic (see `signature`)
   */
  view: GameView;
  /**
   * The stage's signature mechanic as the player sees it, the same as
   * `view.signature`: null for a stage with none, otherwise narrowed by
   * `kind` ("casino", "thread", "review", "funding", "headline",
   * "anomaly"). Each kind carries its countdowns and amounts, and `trigger`:
   * the action that triggers it now, or null when it cannot be triggered.
   */
  signature: SignatureView | null;
  /**
   * Triggers the stage's signature mechanic: posts the thread, acknowledges
   * the pending review, accepts the offer, lobbies away the freeze or claims
   * the anomaly. Does nothing when `signature.trigger` is null.
   */
  triggerSignature: () => void;
  /**
   * Sends a player action to the rules: `{ type: "tap" }` speeds up the gig
   * worked by hand, `{ type: "startGig", gigId }` picks one. The Screen
   * stage also sends the casino's results: `{ type: "casinoResult", amount }`.
   */
  act: (action: Action) => void;
  /** True when the player asked for less motion: skip bobbing, flashing and long animations. */
  reducedMotion: boolean;
}

/**
 * A stage's icons, by item id: every gig, skill, equipment and
 * lifestyle id of the stage's balance. A missing id falls back to a generic
 * icon for its kind.
 */
export type StageIcons = Readonly<Record<string, IconDef>>;

/** Everything specific to one stage, as the shell needs it. */
export interface StageDefinition {
  /** Same as `balance.id`. */
  id: string;
  /**
   * The stage's numbers and names. A stage declares its signature mechanic
   * here, as `balance.signature`, with every interval, duration, multiplier
   * and price of it; the rules make it act in this stage only.
   */
  balance: StageBalance;
  /** The stage's view: fills the area beside (or above) the side panel. */
  View: ComponentType<StageViewProps>;
  icons: StageIcons;
  /** The stage's emblem: in the top bar and the stage transition. */
  emblem: IconDef;
  /**
   * The stage's signature colour, as a token name from tokens.css (the
   * shell uses `var(--c-<accent>)`): tints the top bar's stage badge and the
   * transition.
   */
  accent: AccentColor;
}

/** The token colours a stage can take as its accent. */
export type AccentColor = "blue2" | "blue3" | "violet2" | "green3" | "gold3" | "pink2" | "red2";
