// @blueprint/editor: marks the parts of a client site the client can change.
//
// On the public site every component renders exactly what the site rendered
// before: plain text, a plain <img>. Nothing is added to the page and nothing
// is stored on the visitor's device. The editing behaviour (phase 2) switches
// on only inside <EditProvider editing>, which only /edit will use.
//
// Content is one object: one key per JSON file (basics, photos, hours…).
// A path names a field in it: "basics.phone", "fees.lead.0.price".

import { createContext, useContext, type ElementType, type ReactNode, type ComponentPropsWithoutRef } from "react";

export type Content = Record<string, unknown>;
export type Photo = {
  src: string;
  alt: string;
  w?: number;
  h?: number;
  caption?: string;
  /** The point that must stay in view when the photo is cropped, as "x% y%". */
  focus?: string;
};

/**
 * The editing parts, supplied only by the editor page (./editor). The public
 * site never imports them, so visitors download none of the editing code.
 */
export type EditorParts = {
  Text: (p: { path: string }) => ReactNode;
  Image: (p: { path: string; Tag: ElementType; props: Record<string, unknown> }) => ReactNode;
  Add: (p: { path: string; label: string }) => ReactNode;
};

type Ctx = {
  content: Content;
  /** Turns a stored photo src ("assets/portrait.webp", "/uploads/x.jpg") into a URL. */
  resolveSrc: (src: string) => string;
  editing: boolean;
  parts?: EditorParts;
};
const EditContext = createContext<Ctx | null>(null);

export function EditProvider({
  content,
  resolveSrc = (s) => s,
  editing = false,
  parts,
  children,
}: {
  content: Content;
  resolveSrc?: (src: string) => string;
  editing?: boolean;
  parts?: EditorParts;
  children: ReactNode;
}) {
  return <EditContext.Provider value={{ content, resolveSrc, editing, parts }}>{children}</EditContext.Provider>;
}

function useCtx(): Ctx {
  const c = useContext(EditContext);
  if (!c) throw new Error("@blueprint/editor: wrap the site in <EditProvider>");
  return c;
}

export function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string, unknown>)[k]), obj);
}

/** The value at a path. Throws on a missing path, so a typo fails the build, not the live page. */
export function useEdit<T = unknown>(path: string): T {
  const v = getPath(useCtx().content, path);
  if (v === undefined) throw new Error(`@blueprint/editor: no content at "${path}"`);
  return v as T;
}

/** Is this page the editor? (false on the public site) */
export function useEditing(): boolean {
  return useCtx().editing;
}

/** A piece of editable text. On the public site: the text itself, no wrapper. */
export function EditText({ path }: { path: string }) {
  const { parts } = useCtx();
  const value = useEdit<string>(path);
  if (parts) return <parts.Text path={path} />;
  return <>{value}</>;
}

/**
 * An editable photo. Renders `as` (default <img>) with the stored src and alt,
 * and width/height when stored. Any other prop passes straight through.
 */
export function EditImage<T extends ElementType = "img">({
  path,
  as,
  ...rest
}: { path: string; as?: T } & Omit<ComponentPropsWithoutRef<T>, "src" | "alt">) {
  const { resolveSrc, parts } = useCtx();
  const p = useEdit<Photo>(path);
  const Tag = (as ?? "img") as ElementType;
  const size = p.w && p.h ? { width: p.w, height: p.h } : {};
  // a focus point he chose overrides the site's own crop position
  const own = rest as { style?: Record<string, unknown> };
  const style = p.focus ? { style: { ...own.style, objectPosition: p.focus } } : {};
  const props = { src: resolveSrc(p.src), alt: p.alt, ...size, ...rest, ...style };
  if (parts) return <parts.Image path={path} Tag={Tag} props={props} />;
  return <Tag {...props} />;
}

/**
 * Where the client adds items to a list (gallery photos). Renders nothing on
 * the public site.
 */
export function EditAdd({ path, label }: { path: string; label: string }) {
  const { parts } = useCtx();
  return parts ? <parts.Add path={path} label={label} /> : null;
}

/** The src/alt/size of a photo, for markup that can't use <EditImage>. */
export function usePhoto(path: string): Photo & { url: string } {
  const { resolveSrc } = useCtx();
  const p = useEdit<Photo>(path);
  return { ...p, url: resolveSrc(p.src) };
}

/**
 * A list the client can edit (FAQs, fees, gallery…). Calls `children` with each
 * item and the item's own path, so fields inside can be <EditText>s.
 */
export function EditList<T>({
  path,
  children,
}: {
  path: string;
  children: (item: T, index: number, itemPath: string) => ReactNode;
}) {
  const items = useEdit<T[]>(path);
  return <>{items.map((item, i) => children(item, i, `${path}.${i}`))}</>;
}

export * from "./schema";
