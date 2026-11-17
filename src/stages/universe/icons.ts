import { icon } from "../../ui/icons";
import type { StageIcons } from "../types";

/** The Universe stage's emblem: a ringed planet. */
export const emblem = icon("planet", "violet");

/** Every item of the Universe stage, by id. */
export const icons: StageIcons = {
  moon: icon("moon", "grey"),
  mars: icon("planet", "red"),
  belt: icon("gem", "gold"),
  europa: icon("snowflake", "blue"),
  titan: icon("planet", "pink"),
  proxima: icon("star", "red"),
  trappist: icon("orbit", "violet"),
  rockets: icon("rocket", "blue"),
  terraforming: icon("plant", "green"),
  warp: icon("spiral", "violet"),
  brand: icon("megaphone", "pink"),
  launchpad: icon("flame", "gold"),
  "space-elevator": icon("elevator", "blue"),
  dyson: icon("sun", "gold"),
  wormhole: icon("spiral", "pink"),
  "orbital-hq": icon("satellite", "blue"),
  "moon-logo": icon("moon", "gold"),
  ring: icon("planet", "gold"),
  star: icon("star", "gold"),
  simulation: icon("bed", "violet"),
};
