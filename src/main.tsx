import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Pixel fonts, bundled with the app: nothing is fetched from another site.
import "@fontsource/pixelify-sans/400.css";
import "@fontsource/pixelify-sans/600.css";
import "@fontsource/pixelify-sans/700.css";
import "@fontsource/silkscreen/400.css";
import "@fontsource/jersey-10/400.css";
import { applyPaletteToCss } from "./art";
import { App } from "./ui/App";
import "./ui/tokens.css";
import "./ui/styles.css";

applyPaletteToCss();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
