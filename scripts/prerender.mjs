// Builds the live site for www.corechiro.co.uk into dist-live/:
//   1. the client bundle (vite build --mode live)
//   2. a server bundle of src/entry-server.tsx
//   3. one HTML file per address, with its own title, description, canonical
//      and, on Home, Chiropractic structured data
//   4. robots.txt, sitemap.xml, redirects (Netlify's _redirects, and pages
//      for GitHub Pages) and the favicon
//   5. the editor page, /edit/, built on its own (see vite.config.ts)
//   6. version.json: which commit this is, so the editor can tell it's live
// Run with: npm run build:live
import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist-live");
const ssrOut = join(root, ".ssr-live");
const SITE = "https://www.corechiro.co.uk";

rmSync(out, { recursive: true, force: true });
rmSync(ssrOut, { recursive: true, force: true });
const run = (cmd) => execSync(cmd, { cwd: root, stdio: "inherit" });
run("npx vite build --mode live --outDir dist-live");
run("npx vite build --mode live --ssr src/entry-server.tsx --outDir .ssr-live");

const { render } = await import(pathToFileURL(join(ssrOut, "entry-server.js")).href);
const template = readFileSync(join(out, "index.html"), "utf8");

const desc = (s) => s.replace(/"/g, "&quot;");
// Condition pages: titles and descriptions live with their copy in content.ts.
// Ka Kin's editable content (src/editable/) is checked first.
const { conditions, editable, contentProblems } = await import(pathToFileURL(join(ssrOut, "entry-server.js")).href);
// Photos he uploaded live in public/uploads/: check each one is really there.
const uploads = [];
(function find(v, path) {
  if (typeof v === "string" && v.startsWith("/uploads/")) uploads.push({ path, src: v });
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) find(x, path ? `${path}.${k}` : k);
})(editable, "");
for (const u of uploads)
  if (!existsSync(join(root, "public", u.src))) contentProblems.push({ path: u.path, message: `photo file not found (${u.src})` });
if (contentProblems.length) {
  for (const p of contentProblems) console.error(`  ${p.path}: ${p.message}`);
  // leave no half-built dist-live behind: that folder is what gets deployed
  rmSync(out, { recursive: true, force: true });
  rmSync(ssrOut, { recursive: true, force: true });
  throw new Error(`${contentProblems.length} problem(s) in src/editable/, nothing built`);
}
const { phone, email } = editable.basics;
const firstFee = editable.fees.lead[0].price;
const pages = [
  {
    id: "",
    path: "/",
    title: "Chiropractor in Ham, Richmond | Dr Ka Kin Lee | Core Chiro",
    description:
      `Family chiropractor at 3 Sheridan Road, Ham, Richmond TW10. Dr Ka Kin Lee is GCC registered with a first-class MChiro (AECC). New patient consultation ${firstFee}; fees listed openly.`,
  },
  {
    id: "new-patients",
    path: "/new-patients/",
    title: "New patients: your first visit, fees and FAQ | Core Chiro Richmond",
    description:
      "What happens at your first chiropractic visit with Dr Ka Kin Lee in Ham, Richmond: the five steps, every fee listed openly, and answers to common questions.",
  },
  {
    id: "contact",
    path: "/contact/",
    title: "Contact and opening hours | Core Chiro, Ham, Richmond",
    description:
      `Core Chiro, 3 Sheridan Road, Richmond TW10 7NH. Opening hours, phone ${phone}, parking and the 371 bus. Book online or call Dr Ka Kin Lee.`,
  },
  {
    id: "book-now",
    path: "/book-now/",
    title: "Book an appointment | Core Chiro, Richmond",
    description:
      `Book online with Dr Ka Kin Lee at Core Chiro, Ham, Richmond. New patients start with a ${firstFee} consultation and examination.`,
  },
];
pages.push(
  {
    id: "conditions",
    path: "/conditions/",
    title: "Conditions we help with | Chiropractor in Ham, Richmond | Core Chiro",
    description:
      "The muscle, joint and spine problems Dr Ka Kin Lee helps with at Core Chiro in Ham, Richmond: back and neck pain, headaches, sciatica, shoulder, hip and knee pain, sports injuries and more.",
  },
  ...conditions.map((c) => ({ id: `conditions/${c.id}`, path: `/conditions/${c.id}/`, title: c.title, description: c.description })),
);

// Opening hours for Google, from his editable hours: days with the same times
// share one entry, in the order they first appear; closed days are left out.
function openingHours(hours) {
  const groups = new Map();
  for (const { d, h } of hours) {
    if (h === "Closed") continue;
    const [opens, closes] = h.split("–");
    const key = `${opens}-${closes}`;
    if (!groups.has(key)) groups.set(key, { opens, closes, days: [] });
    groups.get(key).days.push(`https://schema.org/${d}`);
  }
  return [...groups.values()].map((g) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: g.days.length === 1 ? g.days[0] : g.days,
    opens: g.opens,
    closes: g.closes,
  }));
}

// Facts from src/content.ts (his own site and booking system). No ratings:
// Google ignores review markup a business adds about itself.
const ld = {
  "@context": "https://schema.org",
  "@type": "Chiropractic",
  "@id": `${SITE}/#practice`,
  name: "Core Chiro",
  url: `${SITE}/`,
  telephone: "+44" + phone.replace(/\D/g, "").replace(/^0/, ""),
  email,
  image: `${SITE}/og.jpg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "3 Sheridan Road",
    addressLocality: "Richmond",
    postalCode: "TW10 7NH",
    addressCountry: "GB",
  },
  areaServed: ["Ham", "Petersham", "Richmond", "Kingston upon Thames"],
  openingHoursSpecification: openingHours(editable.hours),
  potentialAction: { "@type": "ReserveAction", target: `${SITE}/book-now/` },
  employee: { "@type": "Person", name: "Dr Ka Kin Lee", jobTitle: "Chiropractor" },
  sameAs: ["https://www.instagram.com/corechiro.uk"],
};

for (const p of pages) {
  const head = [
    `<title>${p.title}</title>`,
    `<meta name="description" content="${desc(p.description)}" />`,
    `<link rel="canonical" href="${SITE}${p.path}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Core Chiro" />`,
    `<meta property="og:title" content="${desc(p.title)}" />`,
    `<meta property="og:description" content="${desc(p.description)}" />`,
    `<meta property="og:url" content="${SITE}${p.path}" />`,
    `<meta property="og:image" content="${SITE}/og.jpg" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    p.id === "" ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : "",
  ].join("\n    ");
  let html = template
    .replace(/<meta name="robots"[^>]*>\s*/, "")
    .replace(/<title>[\s\S]*?<\/title>\s*<meta name="description"[^>]*>/, head)
    .replace('<link rel="icon" href="data:," />', '<link rel="icon" href="/favicon.png" type="image/png" />\n    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />')
    // the mock-up loaded all three directions' fonts; the live site is A only
    .replace(/https:\/\/fonts\.googleapis\.com\/css2\?[^"]+/, "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Literata:opsz,wght@7..72,400;7..72,500;7..72,600&display=swap")
    .replace('<div id="root"></div>', `<div id="root">${render(p.id)}</div>`);
  if (html.includes("noindex")) throw new Error(`noindex left in ${p.path}`);
  const file = p.path === "/" ? join(out, "index.html") : join(out, p.path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log("wrote", p.path);
}

writeFileSync(join(out, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /edit/\n\nSitemap: ${SITE}/sitemap.xml\n`);
const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    pages.map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod></url>`).join("\n") +
    `\n</urlset>\n`,
);
// His Squarespace addresses (sitemap read 2026-11-10), so old links and
// Google's index land on the new pages. /book-now and /contact keep their names
// (Netlify serves /contact and /contact/ from the same file; no rule needed, and
// a slash-adding rule would loop, since its matching ignores trailing slashes).
writeFileSync(
  join(out, "_redirects"),
  [
    "/home          /                  301",
    "/about         /                  301",
    "/conditions    /conditions/       301",
    "/faqs          /new-patients/#faq 301",
  ].join("\n") + "\n",
);
// GitHub Pages can't send 301s: a page per old address does the same job
// (Google treats an instant meta refresh as a permanent redirect). /conditions
// needs none there: Pages adds the slash itself.
for (const [from, to] of [["home", "/"], ["about", "/"], ["faqs", "/new-patients/#faq"]]) {
  mkdirSync(join(out, from), { recursive: true });
  writeFileSync(
    join(out, from, "index.html"),
    `<!doctype html>\n<html lang="en-GB">\n<head>\n<meta charset="utf-8" />\n<title>Core Chiro</title>\n` +
      `<link rel="canonical" href="${SITE}${to.split("#")[0]}" />\n<meta http-equiv="refresh" content="0; url=${to}" />\n` +
      `<script>location.replace(${JSON.stringify(to)})</script>\n</head>\n<body><p><a href="${to}">Core Chiro</a></p></body>\n</html>\n`,
  );
}
for (const f of ["favicon.png", "apple-touch-icon.png", "og.jpg"]) copyFileSync(join(root, "live-assets", f), join(out, f));
rmSync(ssrOut, { recursive: true, force: true });

// the editor page: its own bundle, so nothing of it reaches the public pages
const editOut = join(root, ".edit-live");
rmSync(editOut, { recursive: true, force: true });
execSync("npx vite build --mode live --outDir .edit-live", { cwd: root, stdio: "inherit", env: { ...process.env, EDIT_PAGE: "1" } });
cpSync(join(editOut, "edit"), join(out, "edit"), { recursive: true });
cpSync(join(editOut, "assets"), join(out, "assets"), { recursive: true, force: false, errorOnExist: false });
rmSync(editOut, { recursive: true, force: true });

writeFileSync(join(out, "version.json"), JSON.stringify({ commit: process.env.GITHUB_SHA ?? "local" }) + "\n");
console.log("dist-live ready");
