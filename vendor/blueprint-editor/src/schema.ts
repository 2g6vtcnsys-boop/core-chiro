// A site's edit schema: every field the client may change, its label and its
// limits. The same check runs in three places: the site build (a bad file
// stops the build, so it never goes live), the editor page (live limits while
// typing) and the Worker (nothing invalid is saved).

export type TextField = {
  kind: "text";
  label: string;
  max: number;
  min?: number;
  /** A regular expression the whole value must match. */
  pattern?: string;
  /** Shown when the pattern doesn't match, in plain words. */
  hint?: string;
  multiline?: boolean;
};
export type ImageField = {
  kind: "image";
  label: string;
  altMax?: number;
  caption?: boolean;
  /** Shown in the photo sheet: how the photo is cropped, what works best. */
  hint?: string;
};
export type ListField = {
  kind: "list";
  label: string;
  of: Field;
  min?: number;
  max?: number;
  /** The client edits items but can't add, remove or reorder them (the days of the week). */
  fixed?: boolean;
  /** One item, in plain words: "Question", "Fee", "Review". Defaults to the label. */
  item?: string;
};
export type NumberField = { kind: "number"; label: string; min: number; max: number; integer?: boolean };
export type GroupField = { kind: "group"; label: string; fields: Record<string, Field> };
export type Field = TextField | NumberField | ImageField | ListField | GroupField;
/** One entry per content file (basics, photos, hours…). */
export type Schema = Record<string, Field>;

export const text = (label: string, max: number, o: Omit<TextField, "kind" | "label" | "max"> = {}): TextField => ({ kind: "text", label, max, ...o });
export const number = (label: string, min: number, max: number, o: Omit<NumberField, "kind" | "label" | "min" | "max"> = {}): NumberField => ({ kind: "number", label, min, max, ...o });
export const image = (label: string, o: Omit<ImageField, "kind" | "label"> = {}): ImageField => ({ kind: "image", label, ...o });
export const list = (label: string, of: Field, o: Omit<ListField, "kind" | "label" | "of"> = {}): ListField => ({ kind: "list", label, of, ...o });
export const group = (label: string, fields: Record<string, Field>): GroupField => ({ kind: "group", label, fields });

export type Problem = { path: string; message: string };

/**
 * Check content against a schema. `srcOk` says whether a photo src exists
 * (the site knows its own files). Returns every problem; empty means valid.
 * Fields in the content that the schema doesn't name are left alone: they
 * aren't the client's to edit, and the editor never writes them.
 */
export function validate(schema: Schema, content: Record<string, unknown>, srcOk: (src: string) => boolean = () => true): Problem[] {
  const out: Problem[] = [];
  const walk = (f: Field, v: unknown, path: string) => {
    const bad = (message: string) => out.push({ path, message: `${f.label}: ${message}` });
    switch (f.kind) {
      case "text": {
        if (typeof v !== "string") return bad("missing");
        const n = [...v.trim()].length;
        if (n > f.max) bad(`${n} characters, the limit is ${f.max}`);
        if (n < (f.min ?? 1)) bad(f.min ? `needs at least ${f.min} characters` : "can't be empty");
        if (!f.multiline && /\n/.test(v)) bad("must be one line");
        if (f.pattern && !new RegExp(f.pattern, "u").test(v.trim())) bad(f.hint ?? "isn't in the expected format");
        return;
      }
      case "number": {
        if (typeof v !== "number" || !Number.isFinite(v)) return bad("must be a number");
        if (v < f.min || v > f.max) bad(`must be between ${f.min} and ${f.max}`);
        if (f.integer && !Number.isInteger(v)) bad("must be a whole number");
        return;
      }
      case "image": {
        const p = v as { src?: unknown; alt?: unknown; caption?: unknown } | null;
        if (!p || typeof p.src !== "string") return bad("no photo");
        if (!srcOk(p.src)) bad(`photo file not found (${p.src})`);
        if (typeof p.alt !== "string" || !p.alt.trim()) bad("needs a description for people who can't see it");
        else if (p.alt.length > (f.altMax ?? 160)) bad(`description over ${f.altMax ?? 160} characters`);
        if (p.caption !== undefined && (typeof p.caption !== "string" || p.caption.length > 120)) bad("caption over 120 characters");
        const focus = (p as { focus?: unknown }).focus;
        if (focus !== undefined && (typeof focus !== "string" || !/^\d{1,3}% \d{1,3}%$/.test(focus))) bad("focus point isn't valid");
        return;
      }
      case "list": {
        if (!Array.isArray(v)) return bad("missing");
        if (f.min !== undefined && v.length < f.min) bad(`needs at least ${f.min}`);
        if (f.max !== undefined && v.length > f.max) bad(`at most ${f.max}`);
        v.forEach((item, i) => walk(f.of, item, `${path}.${i}`));
        return;
      }
      case "group": {
        if (!v || typeof v !== "object") return bad("missing");
        for (const [k, sub] of Object.entries(f.fields)) walk(sub, (v as Record<string, unknown>)[k], path ? `${path}.${k}` : k);
        return;
      }
    }
  };
  for (const [k, g] of Object.entries(schema)) walk(g, content[k], k);
  return out;
}

// ---- helpers for the editor page -------------------------------------------

const segs = (path: string) => path.split(".");

/** The field a path points at, or undefined when the schema doesn't name it. */
export function fieldAt(schema: Schema, path: string): Field | undefined {
  const [top, ...rest] = segs(path);
  let f: Field | undefined = schema[top];
  for (const k of rest) {
    if (!f) return undefined;
    if (f.kind === "list") f = /^\d+$/.test(k) ? f.of : undefined;
    else if (f.kind === "group") f = f.fields[k];
    else return undefined;
  }
  return f;
}

/** The nearest list a path sits inside that the client may add to, remove from or reorder. */
export function listAt(schema: Schema, path: string): { path: string; index: number; field: ListField } | undefined {
  const s = segs(path);
  for (let i = s.length - 1; i > 0; i--) {
    if (!/^\d+$/.test(s[i])) continue;
    const listPath = s.slice(0, i).join(".");
    const f = fieldAt(schema, listPath);
    if (f?.kind === "list" && !f.fixed) return { path: listPath, index: Number(s[i]), field: f };
  }
  return undefined;
}

/** A new, empty item for a field: the editor shows it with its labels, and the checks say what to fill in. */
export function blank(f: Field): unknown {
  switch (f.kind) {
    case "text": return "";
    case "number": return f.min;
    case "image": return { src: "", alt: "" };
    case "list": return [];
    case "group": return Object.fromEntries(Object.entries(f.fields).map(([k, sub]) => [k, blank(sub)]));
  }
}

export type Change = { path: string; label: string; from: unknown; to: unknown };

/**
 * What differs between two versions of the content, in the client's words.
 * A list that gained, lost or reordered items is one change; an edited field
 * inside a list is its own change.
 */
export function changes(schema: Schema, before: Record<string, unknown>, after: Record<string, unknown>): Change[] {
  const out: Change[] = [];
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const walk = (f: Field, a: unknown, b: unknown, path: string, where: string) => {
    if (same(a, b)) return;
    if (f.kind === "group" && a && b) {
      for (const [k, sub] of Object.entries(f.fields)) walk(sub, (a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${path}.${k}`, where);
      return;
    }
    if (f.kind === "list" && Array.isArray(a) && Array.isArray(b)) {
      const item = f.item ?? f.label;
      // a different length, or an item now at another position: one change for the list
      const moved = a.length === b.length && a.some((x, i) => !same(x, b[i]) && b.some((y, j) => j !== i && same(x, y)));
      if (a.length !== b.length || moved) {
        const d = b.length - a.length;
        out.push({ path, label: `${f.label}: ${d > 0 ? `${d} added` : d < 0 ? `${-d} removed` : "reordered"}`, from: a, to: b });
        return;
      }
      b.forEach((x, i) => walk(f.of, a[i], x, `${path}.${i}`, `${item} ${i + 1}`));
      return;
    }
    out.push({ path, label: where ? `${where} · ${f.label}` : f.label, from: a, to: b });
  };
  for (const [k, f] of Object.entries(schema)) walk(f, before[k], after[k], k, "");
  return out;
}

/**
 * Take from `sent` only what the schema lets the client change; everything
 * else comes from `current` (the live copy), in its own order. The server runs
 * this on everything it's sent, so a tampered request can't write other
 * fields, and fields that aren't the client's (the days beside his opening
 * hours) can't be lost. Photos keep src, alt, w, h, caption and focus.
 */
export function prune(schema: Schema, sent: Record<string, unknown>, current: Record<string, unknown> = {}): Record<string, unknown> {
  const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
  const walk = (f: Field, v: unknown, was: unknown): unknown => {
    switch (f.kind) {
      case "text":
      case "number":
        return v;
      case "image": {
        if (!isObj(v)) return v;
        const out: Record<string, unknown> = {};
        for (const k of ["src", "alt", "w", "h", "caption", "focus"]) if (v[k] !== undefined) out[k] = v[k];
        return out;
      }
      case "list":
        // a fixed list keeps each item's own extra fields; items of other lists are all his
        return Array.isArray(v) ? v.map((x, i) => walk(f.of, x, f.fixed && Array.isArray(was) ? was[i] : undefined)) : v;
      case "group": {
        if (!isObj(v)) return v;
        const out: Record<string, unknown> = isObj(was) ? { ...was } : {};
        for (const [k, sub] of Object.entries(f.fields)) if (k in v) out[k] = walk(sub, v[k], isObj(was) ? was[k] : undefined);
        return out;
      }
    }
  };
  const out: Record<string, unknown> = { ...current };
  for (const [k, f] of Object.entries(schema)) if (k in sent) out[k] = walk(f, sent[k], current[k]);
  // keys the schema doesn't name are never taken from what was sent
  for (const k of Object.keys(out)) if (!(k in schema)) delete out[k];
  return out;
}

/** Every photo src in some content: the server only accepts srcs it already has, or new uploads. */
export function photoSrcs(schema: Schema, content: Record<string, unknown>): string[] {
  const out: string[] = [];
  const walk = (f: Field, v: unknown) => {
    if (f.kind === "image" && v && typeof v === "object" && typeof (v as Photo).src === "string") out.push((v as Photo).src);
    else if (f.kind === "list" && Array.isArray(v)) v.forEach((x) => walk(f.of, x));
    else if (f.kind === "group" && v && typeof v === "object") for (const [k, sub] of Object.entries(f.fields)) walk(sub, (v as Record<string, unknown>)[k]);
  };
  for (const [k, f] of Object.entries(schema)) walk(f, content[k]);
  return out;
}
type Photo = { src: string };
