// Ka Kin's editor page, www.corechiro.co.uk/edit/: his real site, with the
// Blueprint editor on top. Run locally (`npm run dev`, then /edit/), it
// publishes to a copy in the sandbox repo instead, never to his site.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { EditorShell } from "@blueprint/editor/editor";
import { Site } from "./directions/A";
import { editable, resolveSrc, srcExists } from "./editable";
import { schema } from "./edit.schema";
import "./index.css";

// where each field is, for the "fix this" links under Publish
const pageOf = (path: string) =>
  /^(faqs|fees|photos\.steps)/.test(path) ? "#/A/new-patients" : /^gettingHere/.test(path) ? "#/A/contact" : /^hours/.test(path) ? undefined : "#/A";

// on the live site his menu links to real addresses ("/contact/"): here they
// move between pages inside the editor instead. The booking page stays shut.
const routeOf = (href: string) => {
  const m = /^\/((?:new-patients|contact|conditions(?:\/[a-z-]+)?)\/?)?$/.exec(href);
  return m ? `#/A${m[1] ? "/" + m[1].replace(/\/$/, "") : ""}` : undefined;
};

const local = /^(localhost|127\.|192\.168\.)/.test(location.hostname);
const api = {
  url: "https://blueprint-editor.blueprintwebsitedesign.workers.dev",
  site: local ? "core-chiro-sandbox" : "core-chiro",
  clientId: "955512569351-bm34c7oe3u5gbd4au676jj8tim85rckq.apps.googleusercontent.com",
  // on his site, published photos are served by the site itself
  uploadsBase: local ? "https://2g6vtcnsys-boop.github.io/blueprint-editor-sandbox/core-chiro/public/uploads/" : undefined,
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <EditorShell site="core-chiro" content={editable} schema={schema} resolveSrc={resolveSrc} srcOk={srcExists} pageOf={pageOf} routeOf={routeOf} api={api}>
      <Site />
    </EditorShell>
  </StrictMode>,
);
