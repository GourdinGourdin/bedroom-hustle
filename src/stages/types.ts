import type { ComponentType } from "react";
import type { PaletteKey, PixelSprite } from "../art";
import type { Action, GameView, StageBalance } from "../rules/rules";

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
   */
  view: GameView;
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
 * A stage's pixel icons, by item id: every gig, skill, equipment and
 * lifestyle id of the stage's balance. A missing id falls back to a generic
 * icon for its kind.
 */
export type StageIcons = Readonly<Record<string, PixelSprite>>;

/** Everything specific to one stage, as the shell needs it. */
export interface StageDefinition {
  /** Same as `balance.id`. */
  id: string;
  balance: StageBalance;
  /** The stage's view: fills the area beside (or above) the side panel. */
  View: ComponentType<StageViewProps>;
  icons: StageIcons;
  /** A 16x16 emblem for the stage: in the top bar and the stage transition. */
  emblem: PixelSprite;
  /** The stage's signature colour: tints the top bar's stage badge and the transition. */
  accent: PaletteKey;
}
