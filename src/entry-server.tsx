import { renderToString } from "react-dom/server";
import DirectionA from "./directions/A";

// Used only by scripts/prerender.mjs, to write each live page's HTML ahead of
// time so search engines read the content without running JavaScript.
export function render(page: string) {
  return renderToString(<DirectionA page={page} />);
}

// The condition pages' titles and descriptions sit with their copy.
export { conditions } from "./content";

// Ka Kin's editable content, for the structured data and descriptions, and its
// check: scripts/prerender.mjs stops the build on any problem, so content that
// breaks the rules never goes live.
import { validate } from "@blueprint/editor";
import { editable, srcExists } from "./editable";
import { schema } from "./edit.schema";
export { editable };
export const contentProblems = validate(schema, editable, srcExists);
