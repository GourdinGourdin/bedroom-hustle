import { icon } from "../../ui/icons";
import type { StageIcons } from "../types";

/** The World stage's emblem: a globe. */
export const emblem = icon("globe", "green");

/** Every item of the World stage, by id. */
export const icons: StageIcons = {
  "north-america": icon("pin", "blue"),
  europe: icon("pin", "violet"),
  "asia-pacific": icon("pin", "red"),
  "south-asia": icon("pin", "gold"),
  "latin-america": icon("pin", "green"),
  "middle-east-africa": icon("pin", "pink"),
  oceania: icon("pin", "grey"),
  localisation: icon("chat", "blue"),
  partners: icon("link", "green"),
  ambassadors: icon("ring", "pink"),
  policy: icon("landmark", "gold"),
  datacentre: icon("server", "blue"),
  cables: icon("cable", "blue"),
  satellites: icon("satellite", "violet"),
  reactor: icon("atom", "green"),
  hq: icon("building", "blue"),
  campus: icon("plant", "green"),
  yacht: icon("boat", "blue"),
  island: icon("palm", "green"),
  "too-big": icon("crown", "gold"),
};
