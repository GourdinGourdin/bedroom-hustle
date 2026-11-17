/**
 * Graphics quality. "full" draws shadows, soft corner shading and glow;
 * "light" drops them and draws at a lower resolution, for slow devices.
 * The player's setting is "auto" (the game decides by measuring frame time
 * early in a scene), or forces one mode. Kept apart from the game save.
 */
import { useSyncExternalStore } from "react";

export type Quality = "full" | "light";
export type QualitySetting = "auto" | Quality;

const KEY = "ai-game.quality";
const listeners = new Set<() => void>();

let setting: QualitySetting = read();
/** What "auto" chose this session; starts full until a scene measures it slow. */
let autoChoice: Quality = "full";

function read(): QualitySetting {
  try {
    const v = localStorage.getItem(KEY);
    return v === "full" || v === "light" ? v : "auto";
  } catch {
    return "auto";
  }
}

function emit() {
  for (const l of listeners) l();
}

export function getQualitySetting(): QualitySetting {
  return setting;
}

export function setQualitySetting(next: QualitySetting) {
  setting = next;
  try {
    if (next === "auto") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    // Private mode: the choice lasts for this visit only.
  }
  emit();
}

/** The mode scenes draw in now. */
export function effectiveQuality(): Quality {
  return setting === "auto" ? autoChoice : setting;
}

/** True while "auto" has not yet ruled the device slow, so a scene should measure. */
export function shouldMeasure(): boolean {
  return setting === "auto" && autoChoice === "full";
}

/** Called by a scene that measured slow frames: auto switches to light for the rest of the visit. */
export function reportSlow() {
  if (autoChoice === "light") return;
  autoChoice = "light";
  emit();
}

export function subscribeQuality(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

let snapshot = { setting, quality: effectiveQuality() };
function getSnapshot() {
  const quality = effectiveQuality();
  if (snapshot.setting !== setting || snapshot.quality !== quality) snapshot = { setting, quality };
  return snapshot;
}

/** The setting and the mode in use, for a settings control. */
export function useQuality(): { setting: QualitySetting; quality: Quality } {
  return useSyncExternalStore(subscribeQuality, getSnapshot, getSnapshot);
}
