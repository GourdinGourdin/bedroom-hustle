import { icon } from "../../ui/icons";
import type { StageIcons } from "../types";

/** The Screen stage's emblem: a laptop. */
export const emblem = icon("laptop", "blue");

/** Every item of the Screen stage, by id. */
export const icons: StageIcons = {
  pdf: icon("pdf", "red"),
  email: icon("email", "blue"),
  formula: icon("formula", "green"),
  products: icon("products", "gold"),
  landing: icon("landing", "violet"),
  "prompt-course": icon("cap", "blue"),
  "hustle-course": icon("flame", "red"),
  "excel-course": icon("cert", "green"),
  adblock: icon("shield", "red"),
  wifi: icon("wifi", "blue"),
  editor: icon("code", "violet"),
  "pro-plan": icon("claude", "gold"),
  wallpaper: icon("image", "pink"),
  mug: icon("mug", "gold"),
  headphones: icon("headphones", "violet"),
  "ring-light": icon("ring", "gold"),
  "real-desk": icon("desk", "gold"),
};
