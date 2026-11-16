/**
 * The design system's components. Their look comes from `tokens.css` and
 * `kit.css`; use them (and the `frame` classes) rather than styling buttons,
 * panels and windows from scratch.
 */
import "./kit.css";

export { Button, Panel, ProgressBar, Window, useJustBecameTrue } from "./kit";
export type { ButtonProps, PanelProps, ProgressBarProps, WindowProps } from "./kit";
export { useReducedMotion } from "./useReducedMotion";
export { formatDuration, formatIncome, formatMoney, formatPayout, formatSignedMoney } from "../formatMoney";
