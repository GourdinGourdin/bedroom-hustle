import { useMemo } from "react";
import { spriteDataUrl, spriteHeight, spriteWidth } from "./sprite";
import type { PixelSprite } from "./sprite";

export interface PixelIconProps {
  sprite: PixelSprite;
  /** How many screen pixels each art pixel takes. 2 by default (a 16px icon shows at 32px). */
  scale?: number;
  /** Text for screen readers; leave empty for a decorative icon. */
  label?: string;
  className?: string;
}

/**
 * A pixel sprite as an image in the panels, scaled up by a whole number with
 * no smoothing.
 */
export function PixelIcon({ sprite, scale = 2, label = "", className }: PixelIconProps) {
  const src = useMemo(() => spriteDataUrl(sprite), [sprite]);
  return (
    <img
      className={["pixel-icon", className].filter(Boolean).join(" ")}
      src={src}
      width={spriteWidth(sprite) * scale}
      height={spriteHeight(sprite) * scale}
      alt={label}
      aria-hidden={label ? undefined : true}
      draggable={false}
    />
  );
}
