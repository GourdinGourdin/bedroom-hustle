/**
 * The design system's components. Their look comes from `tokens.css` and
 * `kit.css`; use them (and the `frame` classes) rather than styling buttons,
 * bars and windows from scratch.
 */
import "./kit.css";

export { Button, ProgressBar, Window, useJustBecameTrue } from "./kit";
export type { ButtonProps, ProgressBarProps, WindowProps } from "./kit";
export { useReducedMotion } from "./useReducedMotion";
export { formatDuration, formatIncome, formatMoney, formatPayout, formatSignedMoney } from "../formatMoney";
