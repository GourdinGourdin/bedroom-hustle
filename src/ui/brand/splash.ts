/**
 * The splash in `index.html` shows the logo while the game loads. Once the
 * game is on screen it fades out, after being up for at least a moment so it
 * never just flickers.
 */

const MIN_VISIBLE_MS = 1300;
const FADE_MS = 450;

let dismissed = false;

export function dismissSplash(): void {
  if (dismissed || typeof document === "undefined") return;
  dismissed = true;
  const splash = document.getElementById("splash");
  if (!splash) return;
  const wait = Math.max(0, MIN_VISIBLE_MS - performance.now());
  window.setTimeout(() => {
    splash.classList.add("splash-out");
    window.setTimeout(() => splash.remove(), FADE_MS + 50);
  }, wait);
}
