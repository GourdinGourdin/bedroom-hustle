import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// The interface font, bundled with the app: nothing is fetched from another site.
import "@fontsource-variable/nunito/wght.css";
import { App } from "./ui/App";
import "./ui/tokens.css";
import "./ui/styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
