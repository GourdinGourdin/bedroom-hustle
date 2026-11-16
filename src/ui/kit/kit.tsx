import { useEffect, useRef, useState } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { PixelIcon } from "../../art";
import type { PixelSprite } from "../../art";

function classes(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

export interface PanelProps {
  /** A heading in the panel's title strip. Leave out for a plain framed box. */
  title?: ReactNode;
  icon?: PixelSprite;
  /** Something on the right of the title strip: a figure or a small button. */
  aside?: ReactNode;
  /**
   * "raised" is the normal panel; "inset" is a sunken well (a slot, a
   * screen); "gold" marks something special such as the stage goal.
   */
  tone?: "raised" | "inset" | "gold";
  className?: string;
  children?: ReactNode;
}

/** A framed box with a hard pixel outline, notched corners and a bevel. */
export function Panel({ title, icon, aside, tone = "raised", className, children }: PanelProps) {
  return (
    <section className={classes("frame", `frame-${tone}`, "panel", className)}>
      {title !== undefined && (
        <header className="panel-head">
          {icon && <PixelIcon sprite={icon} scale={1} />}
          <h2 className="panel-title">{title}</h2>
          {aside !== undefined && <span className="panel-aside">{aside}</span>}
        </header>
      )}
      {children}
    </section>
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * "buy" (green) spends money; "primary" (gold) is the main call to action;
   * "plain" is everything else; "danger" (red) is destructive.
   */
  variant?: "buy" | "primary" | "plain" | "danger";
  size?: "sm" | "md" | "lg";
  icon?: PixelSprite;
}

/**
 * A pixel-art key: hard outline, bevel, and a depth it sinks into when
 * pressed. Flashes briefly when clicked.
 */
export function Button({ variant = "plain", size = "md", icon, className, children, onClick, ...rest }: ButtonProps) {
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(0), 260);
    return () => clearTimeout(timer);
  }, [flash]);
  return (
    <button
      type="button"
      className={classes("btn", `btn-${variant}`, `btn-${size}`, className)}
      data-flash={flash ? "true" : undefined}
      onClick={(event) => {
        setFlash((n) => n + 1);
        onClick?.(event);
      }}
      {...rest}
    >
      {icon && <PixelIcon sprite={icon} scale={1} />}
      {children}
    </button>
  );
}

export interface WindowProps {
  title: ReactNode;
  icon?: PixelSprite;
  /** Shows a close box in the title bar. */
  onClose?: () => void;
  /** A focused window has a lit title bar. */
  active?: boolean;
  className?: string;
  children?: ReactNode;
}

/**
 * An application window in the game's own retro style: a title bar with an
 * icon and a close box, over a framed body. For the Screen stage's apps and
 * the casino.
 */
export function Window({ title, icon, onClose, active = true, className, children }: WindowProps) {
  return (
    <div className={classes("frame", "frame-raised", "window", className)} data-active={active} role="group">
      <div className="window-bar">
        {icon && <PixelIcon sprite={icon} scale={1} />}
        <span className="window-title">{title}</span>
        {onClose && (
          <button type="button" className="window-close" aria-label="Close" onClick={onClose}>
            <span aria-hidden="true">×</span>
          </button>
        )}
      </div>
      <div className="window-body">{children}</div>
    </div>
  );
}

export interface ProgressBarProps {
  /** From 0 to 1. */
  value: number;
  tone?: "green" | "gold" | "blue";
  /** Draws the bar in this many chunky segments instead of a smooth fill. */
  segments?: number;
  size?: "sm" | "md";
  label: string;
  className?: string;
}

/** A sunken pixel bar, filled smoothly or in segments. */
export function ProgressBar({ value, tone = "green", segments, size = "md", label, className }: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), 1);
  const shown = segments ? Math.floor(clamped * segments + 1e-9) / segments : clamped;
  return (
    <span
      className={classes("bar", `bar-${tone}`, `bar-${size}`, className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      style={segments ? { ["--segments" as string]: segments } : undefined}
      data-segmented={segments ? "true" : undefined}
    >
      <span className="bar-fill" style={{ transform: `scaleX(${shown})` }} />
    </span>
  );
}

/**
 * True for a moment after `flag` turns from false to true: for a brief
 * highlight when something becomes affordable.
 */
export function useJustBecameTrue(flag: boolean, ms = 900): boolean {
  const previous = useRef(flag);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const was = previous.current;
    previous.current = flag;
    if (flag && !was) {
      setOn(true);
      const timer = setTimeout(() => setOn(false), ms);
      return () => clearTimeout(timer);
    }
    if (!flag) setOn(false);
    return undefined;
  }, [flag, ms]);
  return on;
}
