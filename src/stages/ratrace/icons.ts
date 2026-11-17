import { icon } from "../../ui/icons";
import type { StageIcons } from "../types";

/** The Rat Race stage's emblem: a lab flask. */
export const emblem = icon("flask", "blue");

/** Every item of the Rat Race stage, by id. */
export const icons: StageIcons = {
  evals: icon("checklist", "green"),
  "fine-tune": icon("sliders", "violet"),
  "safety-paper": icon("shield", "blue"),
  "board-demo": icon("presentation", "gold"),
  benchmark: icon("trophy", "gold"),
  "log-scale": icon("chart", "green"),
  "all-hands": icon("people", "pink"),
  citations: icon("book", "violet"),
  authorship: icon("pen", "blue"),
  headphones: icon("headphones", "violet"),
  "second-monitor": icon("monitor", "blue"),
  laptop: icon("laptop", "grey"),
  whiteboard: icon("presentation", "blue"),
  queue: icon("bolt", "gold"),
  senior: icon("desk", "blue"),
  staff: icon("window", "blue"),
  principal: icon("star", "violet"),
  fellow: icon("door", "gold"),
  quit: icon("exit", "gold"),
};
