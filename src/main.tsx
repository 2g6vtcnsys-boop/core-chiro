import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import DirectionA from "./directions/A";
import "./index.css";

// `npm run build:client` sets VITE_CLIENT: the copy sent to Ka Kin is the
// chosen direction (A) on its own. The direction index, B and C are only
// reachable through this dynamic import, so the client build drops them.
// The live build (`--mode live`, www.corechiro.co.uk) is the same, with each
// address prerendered by scripts/prerender.mjs; the page is read from the path
// and React renders over the prerendered copy.
const App = import.meta.env.VITE_CLIENT ? null : lazy(() => import("./App"));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {App ? (
      <Suspense fallback={null}>
        <App />
      </Suspense>
    ) : (
      <DirectionA page={import.meta.env.VITE_LIVE ? location.pathname.replace(/^\/|\/$/g, "") : undefined} />
    )}
  </StrictMode>,
);
