// Ka Kin's editable content: one JSON file per part of the site. The Blueprint
// editor writes these files (and photos into public/uploads/); everything else
// in src/ stays Blueprint's to change. Rules: src/edit.schema.ts.
import basics from "./basics.json";
import photos from "./photos.json";
import hours from "./hours.json";
import fees from "./fees.json";
import faqs from "./faqs.json";
import reviews from "./reviews.json";
import gettingHere from "./getting-here.json";
import pages from "./pages.json";

export const editable = { basics, photos, hours, fees, faqs, reviews, gettingHere, pages };
export type Editable = typeof editable;

// A photo's src is either one of the site's own files ("assets/portrait.webp",
// bundled with a hashed name exactly as before) or a photo Ka Kin uploaded
// ("/uploads/…", served as is from public/).
const assets = import.meta.glob<string>("../assets/*.{webp,jpg,jpeg,png}", { eager: true, import: "default" });
export const resolveSrc = (src: string): string => (src.startsWith("assets/") ? assets[`../${src}`] : src);
export const srcExists = (src: string): boolean => (src.startsWith("assets/") ? `../${src}` in assets : src.startsWith("/uploads/"));
