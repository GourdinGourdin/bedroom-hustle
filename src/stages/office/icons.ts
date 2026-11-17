import { icon } from "../../ui/icons";
import type { StageIcons } from "../types";

/** The Office stage's emblem: an office building. */
export const emblem = icon("building", "gold");

/** Every item of the Office stage, by id. */
export const icons: StageIcons = {
  pilot: icon("plane", "blue"),
  seats: icon("people", "green"),
  integration: icon("plug", "violet"),
  enterprise: icon("briefcase", "gold"),
  government: icon("landmark", "grey"),
  "sales-playbook": icon("book", "red"),
  brand: icon("megaphone", "pink"),
  engineering: icon("pizza", "gold"),
  compliance: icon("binder", "grey"),
  wifi: icon("wifi", "blue"),
  "coffee-bar": icon("mug", "gold"),
  servers: icon("server", "green"),
  "meeting-room": icon("people", "blue"),
  "gpu-cluster": icon("chip", "red"),
  "friends-family": icon("heart", "pink"),
  seed: icon("image", "blue"),
  "series-a": icon("paddle", "red"),
  "series-b": icon("bolt", "pink"),
  ipo: icon("bell", "gold"),
};
