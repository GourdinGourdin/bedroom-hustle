import { icon } from "../../ui/icons";
import type { StageIcons } from "../types";

/** The Room stage's emblem: a bed. */
export const emblem = icon("bed", "violet");

/** Every item of the Room stage, by id. */
export const icons: StageIcons = {
  blog: icon("pen", "blue"),
  logo: icon("palette", "pink"),
  chatbot: icon("chat", "green"),
  spreadsheet: icon("formula", "green"),
  wrapper: icon("box", "gold"),
  prompting: icon("wand", "violet"),
  coding: icon("code", "blue"),
  sales: icon("megaphone", "pink"),
  keyboard: icon("keyboard", "violet"),
  monitor: icon("monitor", "blue"),
  laptop: icon("laptop", "grey"),
  gpu: icon("chip", "green"),
  rig: icon("fan", "red"),
  chair: icon("chair", "red"),
  coffee: icon("mug", "gold"),
  "standing-desk": icon("desk", "blue"),
  plant: icon("plant", "green"),
  office: icon("key", "gold"),
};
