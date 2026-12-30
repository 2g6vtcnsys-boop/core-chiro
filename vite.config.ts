import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// @ts-ignore: no @types/node in this project; only these two Node bits are used
import { existsSync } from "node:fs";
declare const process: { env: Record<string, string | undefined> };

// The Blueprint editor package, used from source: a copy in vendor/ in his own
// repo (scripts/export-repo.sh puts it there), else the vault's.
const path = (rel: string) => decodeURIComponent(new URL(rel, import.meta.url).pathname);
const editor = existsSync(path("./vendor/blueprint-editor/src")) ? path("./vendor/blueprint-editor/src") : path("../../../../blueprint-editor/package/src");

// base "./" → relative asset paths, so the mock-up builds host from any
// subpath (the /preview/core-chiro/ copy). The live site (`--mode live`) is
// served from the root of www.corechiro.co.uk with real page addresses like
// /new-patients/, where relative paths would break, so it uses "/".
export default defineConfig(({ mode }) => ({
  base: mode === "live" ? "/" : "./",
  // the live build's switches (as in .env.live, which his repo doesn't carry)
  define: mode === "live" ? { "import.meta.env.VITE_LIVE": '"1"', "import.meta.env.VITE_CLIENT": '"1"' } : {},
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@blueprint/editor": editor },
    // the package has no node_modules of its own: always use this site's React
    dedupe: ["react", "react-dom"],
  },
  server: { fs: { allow: [".", editor] } },
  // EDIT_PAGE=1: build only the editor page (/edit/), apart from the public
  // site, so the public pages and their scripts don't change at all
  build: process.env.EDIT_PAGE ? { rollupOptions: { input: path("./edit/index.html") } } : {},
}));
