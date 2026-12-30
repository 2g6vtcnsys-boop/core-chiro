// The editor page: the client's real site with the Blueprint bar on top.
// Everything editable is marked with corner ticks; text is typed in place,
// photos and list items open a sheet from below. Unpublished changes are kept
// on the client's own device (this page only) until they publish.
//
// Only /edit imports this file. The public site uses ../index.tsx alone.

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { EditProvider, getPath, type Content, type EditorParts, type Photo } from "../index";
import { blank, changes, fieldAt, listAt, validate, type Change, type ImageField, type ListField, type Problem, type Schema } from "../schema";
import { allPhotos, dropPhoto, putPhoto, shrink } from "./photos";
import "./editor.css";

type Sheet = { kind: "photo"; path: string } | { kind: "item"; path: string; index: number } | { kind: "review" } | { kind: "versions" } | null;

/** Where Publish sends changes: the Blueprint editor API (blueprint-editor/worker). */
export type EditorApi = {
  url: string;
  site: string;
  /** Google sign-in client. */
  clientId: string;
  /** Where published photos are served, while the site isn't serving them itself (the sandbox). */
  uploadsBase?: string;
};
type Pub =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "waiting"; commit: string; since: number }
  | { state: "slow"; commit: string }
  | { state: "live" }
  | { state: "error"; message: string; problems?: Problem[]; reload?: boolean };
type Version = { commit: string; date: string; message: string };
type Remote = {
  on: boolean;
  clientId: string;
  email: string | null;
  signIn: (credential: string) => Promise<void>;
  pub: Pub;
  publish: () => Promise<void>;
  versions: () => Promise<Version[]>;
  restore: (commit: string) => Promise<void>;
};

type Ed = {
  base: Content;
  draft: Content;
  schema: Schema;
  problems: Problem[];
  changed: Change[];
  set: (path: string, value: unknown) => void;
  reset: () => void;
  focus: { path: string; el: HTMLElement } | null;
  setFocus: (f: { path: string; el: HTMLElement } | null) => void;
  lastFocus: React.MutableRefObject<string | null>;
  sheet: Sheet;
  openSheet: (s: Sheet) => void;
  photoUrl: (src: string) => string;
  addPhotos: (listPath: string, files: File[], at?: number) => Promise<void>;
  replacePhoto: (path: string, file: File) => Promise<void>;
  goTo: (path: string) => void;
  remote: Remote;
  toast: (msg: string) => void;
};
const EdCtx = createContext<Ed | null>(null);
const useEd = () => {
  const e = useContext(EdCtx);
  if (!e) throw new Error("@blueprint/editor: editing parts used outside <EditorShell>");
  return e;
};

// ---- small helpers -----------------------------------------------------------

const clone = <T,>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const chars = (s: string) => [...s.trim()].length;
const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

function setPath(obj: unknown, segs: string[], value: unknown): unknown {
  if (!segs.length) return value;
  const [k, ...rest] = segs;
  const copy: Record<string, unknown> | unknown[] = Array.isArray(obj) ? [...obj] : { ...(obj as Record<string, unknown>) };
  const next = setPath((obj as Record<string, unknown> | undefined)?.[k], rest, value);
  if (next === undefined && !Array.isArray(copy)) delete (copy as Record<string, unknown>)[k];
  else (copy as Record<string, unknown>)[k] = next;
  return copy;
}

/** A short, stable fingerprint of the published content, to notice it changed under a draft. */
function fingerprint(v: unknown): string {
  const s = JSON.stringify(v);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

function draftIds(v: unknown, out = new Set<string>()): Set<string> {
  if (typeof v === "string" && v.startsWith("draft:")) out.add(v.slice(6));
  else if (v && typeof v === "object") for (const x of Object.values(v)) draftIds(x, out);
  return out;
}

const visible = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)].find((el) => el.offsetParent !== null || el.getClientRects().length > 0);

// ---- the bar -----------------------------------------------------------------

function Mark() {
  return (
    <svg className="bp-mark" viewBox="0 0 100 100" aria-hidden="true">
      <rect x="5" y="5" width="90" height="90" rx="8" fill="#fff" stroke="#1f4e9c" strokeWidth="2.5" />
      {[27, 50, 73].map((x) => (
        <g key={x} stroke="#cbd8f0" strokeWidth="1">
          <line x1={x} y1="6" x2={x} y2="94" />
          <line x1="6" y1={x} x2="94" y2={x} />
        </g>
      ))}
      <path d="M14 20V14H20M86 80V86H80" stroke="#1f4e9c" strokeWidth="1.5" fill="none" />
      <path d="M36 25h17c9 0 14.5 4.6 14.5 11.6 0 4.8-2.6 8.3-6.9 9.9 5.6 1.4 9 5.4 9 11 0 7.8-6.1 12.5-16 12.5H36V25zm9 7.6v11.3h7c4.1 0 6.5-2.1 6.5-5.7 0-3.5-2.4-5.6-6.5-5.6h-7zm0 18.5v12.3h8.2c4.5 0 7.1-2.3 7.1-6.2 0-3.8-2.6-6.1-7.1-6.1H45z" fill="#1f4e9c" />
    </svg>
  );
}

function Bar() {
  const ed = useEd();
  const n = ed.changed.length;
  const bad = ed.problems.length;
  const state = bad ? `${plural(bad, "thing")} to fix` : n ? plural(n, "change") : "No changes";
  return (
    <div className="bp-ui bp-bar">
      <Mark />
      <b>Blueprint.</b>
      <span className={`bp-mono bp-state${bad ? " bp-warn" : ""}`} aria-live="polite">
        {state}
      </span>
      <button type="button" className="bp-mono bp-pub" onClick={() => ed.openSheet({ kind: "review" })}>
        Publish
      </button>
    </div>
  );
}

// ---- the editing parts, plugged into the site's Edit* components ---------------

function Text({ path }: { path: string }) {
  const ed = useEd();
  const field = fieldAt(ed.schema, path);
  const v = getPath(ed.draft, path);
  const str = v == null ? "" : String(v);
  const ref = useRef<HTMLSpanElement>(null);
  // the span is left alone while he types in it, so the caret never jumps;
  // every other copy of the same field (the phone appears nine times) follows
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.textContent !== str && document.activeElement !== el) el.textContent = str;
    // in a flex row ("Call 077298 77288" on a button) the space beside the
    // field would collapse once the field is its own box: put it back
    const parent = el.parentElement;
    if (parent && getComputedStyle(parent).display.includes("flex")) {
      const before = el.previousSibling, after = el.nextSibling;
      el.style.marginLeft = before?.nodeType === 3 && /\s$/.test(before.textContent ?? "") ? "0.28em" : "";
      el.style.marginRight = after?.nodeType === 3 && /^\s/.test(after.textContent ?? "") ? "0.28em" : "";
    }
  });
  if (!field || (field.kind !== "text" && field.kind !== "number")) return <>{str}</>;
  const bad = ed.problems.some((p) => p.path === path);
  return (
    <span
      ref={ref}
      className={`bp-text${bad ? " bp-bad" : ""}`}
      data-bp-path={path}
      data-label={field.label}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      role="textbox"
      aria-label={field.label}
      inputMode={field.kind === "number" ? "numeric" : field.label.toLowerCase().includes("phone") ? "tel" : undefined}
      enterKeyHint="done"
      spellCheck
      onFocus={(e) => ed.setFocus({ path, el: e.currentTarget })}
      onBlur={() => ed.setFocus(null)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      onInput={(e) => {
        const el = e.currentTarget;
        let t = el.textContent ?? "";
        if (/\n/.test(t)) {
          t = t.replace(/\s*\n\s*/g, " ");
          el.textContent = t;
        }
        const num = t.trim();
        ed.set(path, field.kind === "number" && /^\d+$/.test(num) ? Number(num) : t);
      }}
    />
  );
}

function Img({ path, Tag, props }: { path: string; Tag: ElementType; props: Record<string, unknown> }) {
  const ed = useEd();
  const on = ed.sheet?.kind === "photo" && ed.sheet.path === path;
  const bad = ed.problems.some((p) => p.path === path);
  const className = [props.className, "bp-photo", on && "bp-on", bad && "bp-bad"].filter(Boolean).join(" ");
  return <Tag {...props} className={className} data-bp-photo={path} />;
}

function Add({ path, label }: { path: string; label: string }) {
  const ed = useEd();
  const input = useRef<HTMLInputElement>(null);
  const list = fieldAt(ed.schema, path) as ListField | undefined;
  const items = (getPath(ed.draft, path) as unknown[] | undefined) ?? [];
  const full = list?.max !== undefined && items.length >= list.max;
  return (
    <div className="bp-ui bp-add-wrap">
      <button type="button" className="bp-add" disabled={full} onClick={() => input.current?.click()}>
        <span className="bp-add-plus" aria-hidden="true">+</span>
        <span>{full ? "Your gallery is full" : label}</span>
        {list?.max !== undefined && <small className="bp-mono">{`${items.length} of ${list.max}`}</small>}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length) void ed.addPhotos(path, files);
        }}
      />
    </div>
  );
}

const parts: EditorParts = { Text, Image: Img, Add };

// ---- the dimension line under the field being typed in -------------------------

function Measure() {
  const ed = useEd();
  const f = ed.focus;
  const [box, setBox] = useState<{ top: number; left: number; width: number } | null>(null);
  useEffect(() => {
    if (!f) return setBox(null);
    let raf = 0;
    const tick = () => {
      const r = f.el.getBoundingClientRect();
      const width = Math.min(Math.max(r.width, 150), window.innerWidth - 16);
      const left = Math.min(Math.max(8, r.left), window.innerWidth - width - 8) + window.scrollX;
      const top = r.bottom + window.scrollY + 7;
      setBox((b) => (b && b.top === top && b.left === left && b.width === width ? b : { top, left, width }));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [f]);
  if (!f || !box) return null;
  const field = fieldAt(ed.schema, f.path);
  if (!field || (field.kind !== "text" && field.kind !== "number")) return null;
  const v = getPath(ed.draft, f.path);
  const str = v == null ? "" : String(v);
  const n = chars(str);
  const list = listAt(ed.schema, f.path);
  const problem = ed.problems.find((p) => p.path === f.path);
  const count = field.kind === "text" ? `${n} / ${field.max}` : null;
  const over = field.kind === "text" && (n > field.max || n < (field.min ?? 1));
  const items = list ? ((getPath(ed.draft, list.path) as unknown[]) ?? []).length : 0;
  return (
    <div className="bp-ui bp-measure bp-mono" style={{ top: box.top, left: box.left, width: box.width }}>
      <i className={`bp-dimline${over ? " bp-over" : ""}`} />
      <div className="bp-measure-row">
        <span>{field.label}</span>
        {count && <span className={over ? "bp-over" : ""}>{count}</span>}
        {list && (
          <button
            type="button"
            className="bp-more"
            onPointerDown={(e) => e.preventDefault()}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              (document.activeElement as HTMLElement | null)?.blur();
              ed.openSheet({ kind: "item", path: list.path, index: list.index });
            }}
          >
            {`${list.field.item ?? list.field.label} ${list.index + 1} of ${items} ›`}
          </button>
        )}
      </div>
      {problem && field.kind === "text" && !over && <div className="bp-measure-row bp-over">{field.hint ?? problem.message}</div>}
    </div>
  );
}

// ---- sheets ----------------------------------------------------------------------

function SheetHost() {
  const ed = useEd();
  const s = ed.sheet;
  useEffect(() => {
    if (!s) return;
    // lock the page behind the sheet. On <body>: the site sets overflow-x on
    // body, and locking <html> instead would make body the scroller and
    // unpin the Blueprint bar
    const body = document.body;
    const before = body.style.overflow;
    body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && ed.openSheet(null);
    window.addEventListener("keydown", esc);
    return () => {
      body.style.overflow = before;
      window.removeEventListener("keydown", esc);
    };
  }, [s, ed]);
  if (!s) return null;
  return (
    <div className="bp-ui bp-layer">
      <div className="bp-shade" onClick={() => ed.openSheet(null)} />
      <div className="bp-sheet" role="dialog" aria-modal="true">
        {s.kind === "photo" && <PhotoSheet key={s.path} path={s.path} />}
        {s.kind === "item" && <ItemSheet key={`${s.path}.${s.index}`} path={s.path} index={s.index} />}
        {s.kind === "review" && <ReviewSheet />}
        {s.kind === "versions" && <VersionsSheet />}
      </div>
    </div>
  );
}

/** Two taps to do something that loses work: the first arms it, for a few seconds. */
function useArm(): [boolean, () => boolean] {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return [armed, () => (armed ? true : (setArmed(true), false))];
}

function ListActions({ path, index, onDone }: { path: string; index: number; onDone: () => void }) {
  const ed = useEd();
  const list = fieldAt(ed.schema, path) as ListField;
  const items = (getPath(ed.draft, path) as unknown[]) ?? [];
  const n = items.length;
  const canAdd = list.max === undefined || n < list.max;
  const canRemove = n > (list.min ?? 0);
  const isPhoto = list.of.kind === "image";
  const label = (list.item ?? list.label).toLowerCase();
  const [armed, arm] = useArm();
  const picker = useRef<HTMLInputElement>(null);
  const [pickAt, setPickAt] = useState(0);
  const move = (to: number) => {
    const next = [...items];
    const [x] = next.splice(index, 1);
    next.splice(to, 0, x);
    ed.set(path, next);
    ed.openSheet(isPhoto ? { kind: "photo", path: `${path}.${to}` } : { kind: "item", path, index: to });
  };
  const add = (at: number) => {
    if (isPhoto) {
      setPickAt(at);
      picker.current?.click();
      return;
    }
    const next = [...items];
    next.splice(at, 0, blank(list.of));
    ed.set(path, next);
    onDone();
    // straight into the new item's first field
    setTimeout(() => {
      const el = visible(`[data-bp-path^="${path}.${at}."], [data-bp-path="${path}.${at}"]`);
      el?.scrollIntoView({ block: "center" });
      el?.focus();
    }, 60);
  };
  return (
    <>
      <div className="bp-row">
        {canAdd && (
          <>
            <button type="button" className="bp-b" onClick={() => add(index)}>
              + Add above
            </button>
            <button type="button" className="bp-b" onClick={() => add(index + 1)}>
              + Add below
            </button>
          </>
        )}
        <button type="button" className="bp-b" disabled={index === 0} onClick={() => move(index - 1)}>
          ↑ Move up
        </button>
        <button type="button" className="bp-b" disabled={index === n - 1} onClick={() => move(index + 1)}>
          ↓ Move down
        </button>
        {canRemove && (
          <button
            type="button"
            className="bp-b bp-danger bp-wide"
            onClick={() => {
              if (!arm()) return;
              const next = [...items];
              next.splice(index, 1);
              ed.set(path, next);
              onDone();
              ed.toast(`Removed. Undo it under Publish if that was a mistake.`);
            }}
          >
            {armed ? `Tap again to remove this ${label}` : `Remove this ${label}`}
          </button>
        )}
      </div>
      {isPhoto && (
        <input
          ref={picker}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            if (files.length) void ed.addPhotos(path, files, pickAt);
          }}
        />
      )}
    </>
  );
}

function ItemSheet({ path, index }: { path: string; index: number }) {
  const ed = useEd();
  const list = fieldAt(ed.schema, path) as ListField | undefined;
  const items = (getPath(ed.draft, path) as unknown[] | undefined) ?? [];
  if (!list || index >= items.length) return null;
  return (
    <>
      <h4 className="bp-mono">{`${list.item ?? list.label} ${index + 1} of ${items.length}`}</h4>
      <p className="bp-hint">{list.label}</p>
      <ListActions path={path} index={index} onDone={() => ed.openSheet(null)} />
      <div className="bp-row">
        <button type="button" className="bp-b bp-primary" onClick={() => ed.openSheet(null)}>
          Done
        </button>
      </div>
    </>
  );
}

function PhotoSheet({ path }: { path: string }) {
  const ed = useEd();
  const field = fieldAt(ed.schema, path) as ImageField | undefined;
  const p = getPath(ed.draft, path) as Photo | undefined;
  const was = getPath(ed.base, path) as Photo | undefined;
  const list = listAt(ed.schema, path);
  const replace = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  if (!field || !p) return null;
  const n = list ? ((getPath(ed.draft, list.path) as unknown[]) ?? []).length : 0;
  const altMax = field.altMax ?? 160;
  const changed = JSON.stringify(p) !== JSON.stringify(was);
  const [fx, fy] = (p.focus ?? "50% 50%").split(" ");
  const altBad = !p.alt.trim() || p.alt.length > altMax;
  return (
    <>
      <h4 className="bp-mono">{list ? `${list.field.item ?? list.field.label} ${list.index + 1} of ${n}` : field.label}</h4>
      {field.hint && <p className="bp-hint">{field.hint}</p>}
      {/* cropped photos get a focus point; gallery photos are shown whole */}
      {!list && p.src && (
        <>
          <div
            className="bp-focus"
            onClick={(e) => {
              const r = (e.currentTarget.querySelector("img") as HTMLImageElement).getBoundingClientRect();
              const x = Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
              const y = Math.round(Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)));
              ed.set(`${path}.focus`, `${x}% ${y}%`);
            }}
          >
            <span className="bp-focus-img">
              <img src={ed.photoUrl(p.src)} alt="" />
              {p.focus && <i className="bp-cross" style={{ left: fx, top: fy } as CSSProperties} />}
            </span>
          </div>
          <p className="bp-hint">{p.focus ? "The ring stays in view however the page crops it." : "Tap the part of the photo that must always show."}</p>
        </>
      )}
      {list && p.src && (
        <div className="bp-focus bp-still">
          <span className="bp-focus-img">
            <img src={ed.photoUrl(p.src)} alt="" />
          </span>
        </div>
      )}
      <div className="bp-row">
        <button type="button" className="bp-b bp-primary" disabled={busy} onClick={() => replace.current?.click()}>
          {busy ? "Preparing photo…" : "Replace photo"}
        </button>
        {!list && p.focus && (
          <button type="button" className="bp-b" onClick={() => ed.set(`${path}.focus`, undefined)}>
            Reset the focus
          </button>
        )}
        {was && changed && (
          <button type="button" className="bp-b" onClick={() => ed.set(path, clone(was))}>
            Undo changes
          </button>
        )}
      </div>
      <label className="bp-field">
        <span className="bp-mono">
          Describe it, for people who can't see it
          <em className={altBad ? "bp-over" : ""}>{`${p.alt.length} / ${altMax}`}</em>
        </span>
        <input
          className={altBad ? "bp-bad" : ""}
          value={p.alt}
          maxLength={altMax + 40}
          onChange={(e) => ed.set(`${path}.alt`, e.target.value)}
        />
      </label>
      {field.caption && (
        <label className="bp-field">
          <span className="bp-mono">
            Caption, shown under it (optional)
            <em>{`${(p.caption ?? "").length} / 120`}</em>
          </span>
          <input value={p.caption ?? ""} maxLength={160} onChange={(e) => ed.set(`${path}.caption`, e.target.value || undefined)} />
        </label>
      )}
      {list && <ListActions path={list.path} index={list.index} onDone={() => ed.openSheet(null)} />}
      <div className="bp-row">
        <button type="button" className="bp-b bp-primary" onClick={() => ed.openSheet(null)}>
          Done
        </button>
      </div>
      <input
        ref={replace}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setBusy(true);
          try {
            await ed.replacePhoto(path, file);
          } finally {
            setBusy(false);
          }
        }}
      />
    </>
  );
}

function short(v: unknown): string {
  if (typeof v === "string") return v.length > 60 ? v.slice(0, 57) + "…" : v || "(empty)";
  if (typeof v === "number") return String(v);
  if (v && typeof v === "object" && "src" in v) return "a photo";
  return "";
}

function ReviewSheet() {
  const ed = useEd();
  const [armed, arm] = useArm();
  const n = ed.changed.length;
  return (
    <>
      <h4 className="bp-mono">{n ? `${plural(n, "unpublished change")}` : "No changes yet"}</h4>
      {ed.problems.length > 0 && (
        <>
          <p className="bp-hint bp-over">{`Fix ${ed.problems.length === 1 ? "this" : "these"} before publishing:`}</p>
          <ul className="bp-list">
            {ed.problems.map((p) => (
              <li key={p.path}>
                <button type="button" className="bp-link" onClick={() => ed.goTo(p.path)}>
                  {p.message} ›
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {n > 0 && (
        <ul className="bp-list">
          {ed.changed.map((c) => (
            <li key={c.path} className="bp-change">
              <span>
                <b>{c.label}</b>
                {typeof c.to !== "object" && <small>{`${short(c.from)} → ${short(c.to)}`}</small>}
              </span>
              <button type="button" className="bp-b bp-small" onClick={() => ed.set(c.path, clone(c.from))}>
                Undo
              </button>
            </li>
          ))}
        </ul>
      )}
      <PublishControls />
      {n > 0 && (
        <div className="bp-row">
          <button
            type="button"
            className="bp-b bp-danger bp-wide"
            onClick={() => {
              if (!arm()) return;
              ed.reset();
              ed.openSheet(null);
            }}
          >
            {armed ? "Tap again to discard every change" : "Discard all changes"}
          </button>
        </div>
      )}
    </>
  );
}

function SignIn() {
  const ed = useEd();
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    loadGoogle()
      .then((g) => {
        if (!live || !box.current) return;
        g.accounts.id.initialize({ client_id: ed.remote.clientId, callback: (r: { credential: string }) => void ed.remote.signIn(r.credential), ux_mode: "popup" });
        g.accounts.id.renderButton(box.current, { theme: "outline", size: "large", text: "signin_with", width: 280 });
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [ed.remote]);
  return (
    <div className="bp-signin">
      <p className="bp-hint">Sign in with Google to publish. Only the people this site belongs to can.</p>
      <div ref={box} className="bp-gbtn" />
      {failed && <p className="bp-hint bp-over">Google sign-in didn't load. Check the connection and reopen this.</p>}
    </div>
  );
}

let google: Promise<any> | null = null; // eslint-disable-line @typescript-eslint/no-explicit-any
function loadGoogle() {
  google ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = () => resolve((window as unknown as { google: unknown }).google);
    s.onerror = () => {
      google = null;
      reject(new Error("no google"));
    };
    document.head.appendChild(s);
  });
  return google;
}

function PublishControls() {
  const ed = useEd();
  const r = ed.remote;
  const n = ed.changed.length;
  if (!r.on)
    return <p className="bp-hint">Publishing isn't set up for this page. Your changes stay on this device, even if you close the page.</p>;
  if (!r.email) return <SignIn />;
  const busy = r.pub.state === "sending" || r.pub.state === "waiting";
  const can = n > 0 && !ed.problems.length && !busy;
  return (
    <>
      <div className="bp-row">
        <button type="button" className="bp-b bp-primary" disabled={!can} onClick={() => void r.publish()}>
          {r.pub.state === "sending" ? "Publishing…" : r.pub.state === "waiting" ? "Going live…" : "Publish"}
        </button>
      </div>
      <PubState />
      <p className="bp-hint">{`Signed in as ${r.email}.`}</p>
      <div className="bp-row">
        <button type="button" className="bp-b bp-wide" disabled={busy} onClick={() => ed.openSheet({ kind: "versions" })}>
          Earlier versions
        </button>
      </div>
    </>
  );
}

function PubState() {
  const p = useEd().remote.pub;
  if (p.state === "waiting")
    return <p className="bp-hint">Your changes are saved. The site usually updates within a minute, and you can keep editing.</p>;
  if (p.state === "slow")
    return (
      <p className="bp-hint">
        Your changes are saved and safe. The site is slow to update today, but they'll go live on their own. You don't need to publish
        again.
      </p>
    );
  if (p.state === "live") return <p className="bp-hint bp-good">Your changes are live.</p>;
  if (p.state === "error")
    return (
      <div className="bp-hint bp-over">
        <p>{p.message}</p>
        {p.problems?.map((x) => <p key={x.path}>{x.message}</p>)}
        {p.reload && (
          <button type="button" className="bp-b bp-small" onClick={() => location.reload()}>
            Reload
          </button>
        )}
      </div>
    );
  return null;
}

function VersionsSheet() {
  const ed = useEd();
  const [list, setList] = useState<Version[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [armed, setArmed] = useState<string | null>(null);
  useEffect(() => {
    ed.remote.versions().then(setList, (e: Error) => setErr(e.message));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const dirty = ed.changed.length > 0;
  return (
    <>
      <h4 className="bp-mono">Earlier versions</h4>
      <p className="bp-hint">Every publish is kept. Putting an old one back publishes it again as the newest version, so nothing is lost.</p>
      {dirty && <p className="bp-hint bp-over">Publish or discard your unpublished changes first.</p>}
      {err && <p className="bp-hint bp-over">{err}</p>}
      {!list && !err && <p className="bp-hint">Loading…</p>}
      {list && (
        <ul className="bp-list">
          {list.map((v, i) => (
            <li key={v.commit} className="bp-change">
              <span>
                <b>{new Date(v.date).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</b>
                <small>{i === 0 ? `Live now · ${v.message}` : v.message}</small>
              </span>
              {i > 0 && (
                <button
                  type="button"
                  className="bp-b bp-small"
                  disabled={dirty}
                  onClick={() => {
                    if (armed !== v.commit) return setArmed(v.commit);
                    void ed.remote.restore(v.commit);
                    ed.openSheet({ kind: "review" });
                  }}
                >
                  {armed === v.commit ? "Tap to confirm" : "Put back"}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="bp-row">
        <button type="button" className="bp-b bp-primary" onClick={() => ed.openSheet({ kind: "review" })}>
          Back
        </button>
      </div>
    </>
  );
}

function Toast({ msg }: { msg: string | null }) {
  return msg ? (
    <div className="bp-ui bp-toast" role="status">
      {msg}
    </div>
  ) : null;
}

// ---- the shell -------------------------------------------------------------------

export function EditorShell({
  site,
  content,
  schema,
  resolveSrc,
  srcOk,
  pageOf,
  routeOf,
  api,
  children,
}: {
  /** Names this site's drafts on the device. */
  site: string;
  content: Content;
  schema: Schema;
  resolveSrc: (src: string) => string;
  srcOk: (src: string) => boolean;
  /** The address of the page a field is on, for "fix this" links ("#/A/contact"). */
  pageOf?: (path: string) => string | undefined;
  /**
   * The site's own page links, as editor navigation: given a link's href, the
   * "#/..." address to show instead, or undefined to leave it blocked. A live
   * site links to "/contact/"; the editor page shows it at "#/A/contact".
   */
  routeOf?: (href: string) => string | undefined;
  /** Where Publish sends changes. Without it, Publish explains it isn't set up. */
  api?: EditorApi;
  children: ReactNode;
}) {
  const key = `blueprint-editor:${site}`;
  const routeOfRef = useRef(routeOf);
  routeOfRef.current = routeOf;
  // what's live: the site's own copy, then the API's once he signs in
  const [base, setBase] = useState<Content>(content);
  const stamp = useMemo(() => fingerprint(base), [base]);
  const restored = useRef(false);
  const [draft, setDraft] = useState<Content>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "null") as { base: string; draft: Content } | null;
      if (saved?.draft) {
        restored.current = true;
        return saved.draft;
      }
    } catch {
      /* a damaged draft is dropped */
    }
    return clone(base);
  });
  const [urls, setUrls] = useState<Record<string, string> | null>(null);
  const [focus, setFocusState] = useState<Ed["focus"]>(null);
  const lastFocus = useRef<string | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = (m: string) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 3200);
  };

  // photos waiting on this device: load them, and drop any no draft uses
  useEffect(() => {
    let live = true;
    allPhotos()
      .then((all) => {
        if (!live) return;
        const used = draftIds(draft);
        const out: Record<string, string> = {};
        for (const [id, blob] of all) {
          if (used.has(id)) out[id] = URL.createObjectURL(blob);
          else void dropPhoto(id);
        }
        setUrls(out);
      })
      .catch(() => setUrls({}));
    if (restored.current) toast("Your unpublished changes are back.");
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const photoUrl = (src: string) => {
    if (src.startsWith("draft:")) return urls?.[src.slice(6)] ?? "";
    const up = /^\/uploads\/(.+)$/.exec(src);
    if (up && urls?.[up[1]]) return urls[up[1]]; // just published from this device: still on hand
    if (up && api?.uploadsBase) return api.uploadsBase + up[1];
    return resolveSrc(src);
  };
  const exists = (src: string) => (src.startsWith("draft:") ? !!urls && src.slice(6) in urls : srcOk(src));

  const problems = useMemo(() => (urls ? validate(schema, draft, exists) : []), [schema, draft, urls]); // eslint-disable-line react-hooks/exhaustive-deps
  const changed = useMemo(() => changes(schema, base, draft), [schema, base, draft]);

  // keep the draft on this device as he goes; nothing at all once it matches the site
  useEffect(() => {
    const t = setTimeout(() => {
      if (changed.length) localStorage.setItem(key, JSON.stringify({ base: stamp, draft, savedAt: Date.now() }));
      else localStorage.removeItem(key);
    }, 250);
    return () => clearTimeout(t);
  }, [draft, changed.length, key, stamp]);

  // a desktop browser asks before closing with unpublished changes (iPhone Safari ignores this; the saved draft covers it)
  useEffect(() => {
    if (!changed.length) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed.length]);

  const blurTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const setFocus = (f: Ed["focus"]) => {
    clearTimeout(blurTimer.current);
    if (f) {
      lastFocus.current = f.path;
      setFocusState(f);
    } else blurTimer.current = setTimeout(() => setFocusState(null), 120);
  };

  const set = (path: string, value: unknown) => setDraft((d) => setPath(d, path.split("."), value) as Content);

  const store = async (file: File) => {
    const s = await shrink(file);
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${s.ext}`;
    try {
      await putPhoto(id, s.blob);
    } catch {
      // the photo still works until the page closes; it just isn't kept on the device
      setTimeout(() => toast("This phone wouldn't keep the photo for later. Publish before closing the page."), 3300);
    }
    const url = URL.createObjectURL(s.blob);
    setUrls((u) => ({ ...(u ?? {}), [id]: url }));
    return { src: `draft:${id}`, w: s.w, h: s.h };
  };

  // ---- publishing, through the editor API ----
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [version, setVersion] = useState<string | null>(null);
  const [pub, setPub] = useState<Pub>({ state: "idle" });
  const now = useRef({ base, draft, urls, version, token });
  now.current = { base, draft, urls, version, token };

  const call = async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
    if (!api) throw new Error("not set up");
    const sep = path.includes("?") ? "&" : "?";
    const r = await fetch(`${api.url}${path}${sep}site=${encodeURIComponent(api.site)}`, {
      ...init,
      headers: { Authorization: `Bearer ${now.current.token}`, "Content-Type": "application/json" },
    });
    const body = (await r.json().catch(() => ({}))) as T & { error?: string; problems?: Problem[] };
    if (r.status === 401) {
      setToken(null);
      setEmail(null);
    }
    if (!r.ok) throw Object.assign(new Error(body.error ?? `Couldn't reach the editor service (${r.status}).`), { status: r.status, body });
    return body;
  };

  /** Take the live content as the new base, keeping every change he's made on top of it. */
  const rebase = (live: Content) => {
    const mine = changes(schema, now.current.base, now.current.draft);
    let next = clone(live);
    for (const c of mine) next = setPath(next, c.path.split("."), clone(c.to)) as Content;
    setBase(live);
    setDraft(next);
  };

  // a newer publish takes over from an older wait
  const waitFor = useRef("");
  const waitLive = async (commit: string) => {
    waitFor.current = commit;
    setPub({ state: "waiting", commit, since: Date.now() });
    // every 5 s for 5 minutes, then every 30 s for up to an hour
    for (let i = 0; i < 180; i++) {
      await new Promise((r) => setTimeout(r, i < 60 ? 5000 : 30000));
      if (waitFor.current !== commit) return;
      if (i === 60) setPub({ state: "slow", commit });
      try {
        const s = await call<{ live: boolean }>(`/status?commit=${commit}`);
        if (waitFor.current !== commit) return;
        if (s.live) {
          setPub({ state: "live" });
          toast("Your changes are live.");
          return;
        }
      } catch {
        /* keep waiting */
      }
    }
  };

  const fail = (e: unknown) => {
    const err = e as Error & { status?: number; body?: { problems?: Problem[] } };
    setPub({ state: "error", message: err.message, problems: err.body?.problems, reload: err.status === 409 });
  };

  const toB64 = (blob: Blob) =>
    new Promise<string>((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result).split(",")[1]);
      fr.onerror = () => reject(fr.error);
      fr.readAsDataURL(blob);
    });

  const remote: Remote = {
    on: !!api,
    clientId: api?.clientId ?? "",
    email,
    pub,
    async signIn(credential) {
      now.current.token = credential;
      setToken(credential);
      try {
        const me = await call<{ email: string }>("/me");
        const live = await call<{ version: string; content: Content }>("/content");
        setEmail(me.email);
        setVersion(live.version);
        rebase(live.content);
      } catch (e) {
        setToken(null);
        toast((e as Error).message);
      }
    },
    async publish() {
      setPub({ state: "sending" });
      try {
        const { draft: d, urls: u, version: v } = now.current;
        const photos: Record<string, string> = {};
        for (const id of draftIds(d)) {
          if (!u?.[id]) throw new Error("A photo is missing on this device. Replace it and publish again.");
          photos[id] = await toB64(await (await fetch(u[id])).blob());
        }
        const r = await call<{ commit: string; content: Content; unchanged?: boolean }>("/publish", {
          method: "POST",
          body: JSON.stringify({ base: v, content: d, photos }),
        });
        setVersion(r.commit);
        setBase(r.content);
        setDraft(r.content);
        for (const id of Object.keys(photos)) void dropPhoto(id); // published: no longer a draft
        if (r.unchanged) return setPub({ state: "idle" });
        void waitLive(r.commit);
      } catch (e) {
        fail(e);
      }
    },
    async versions() {
      return (await call<{ versions: Version[] }>("/history")).versions;
    },
    async restore(commit) {
      setPub({ state: "sending" });
      try {
        const r = await call<{ commit: string; content: Content; unchanged?: boolean }>("/restore", { method: "POST", body: JSON.stringify({ commit }) });
        setVersion(r.commit);
        setBase(r.content);
        setDraft(r.content);
        if (r.unchanged) return setPub({ state: "idle" });
        void waitLive(r.commit);
      } catch (e) {
        fail(e);
      }
    },
  };

  const ed: Ed = {
    base,
    draft,
    schema,
    problems,
    changed,
    set,
    reset: () => setDraft(clone(base)),
    focus,
    setFocus,
    lastFocus,
    sheet,
    openSheet: setSheet,
    photoUrl,
    toast,
    remote,
    async addPhotos(listPath, files, at) {
      const list = fieldAt(schema, listPath) as ListField;
      const have = ((getPath(draft, listPath) as unknown[]) ?? []).length;
      const room = list.max === undefined ? files.length : Math.max(0, list.max - have);
      if (room < files.length) toast(`Only ${room} more ${room === 1 ? "photo fits" : "photos fit"}; the rest were left out.`);
      toast(files.length > 1 ? "Preparing your photos…" : "Preparing your photo…");
      try {
        const added: Photo[] = [];
        for (const f of files.slice(0, room)) added.push({ ...(await store(f)), alt: "" });
        if (!added.length) return;
        let index = 0;
        setDraft((d) => {
          const items = [...(((getPath(d, listPath) as unknown[]) ?? []) as unknown[])];
          index = at ?? items.length;
          items.splice(index, 0, ...added);
          return setPath(d, listPath.split("."), items) as Content;
        });
        setTimeout(() => {
          setSheet({ kind: "photo", path: `${listPath}.${index}` });
          toast(added.length > 1 ? `${added.length} photos added. Describe each one.` : "Photo added. Describe it below.");
        }, 30);
      } catch (e) {
        toast(e instanceof Error ? e.message : "That photo couldn't be added.");
      }
    },
    async replacePhoto(path, file) {
      try {
        const s = await store(file);
        const p = getPath(draft, path) as Photo;
        // the old description was about the old photo
        set(path, { ...p, ...s, alt: "", focus: undefined });
        toast("Photo replaced. Describe the new one below.");
      } catch (e) {
        toast(e instanceof Error ? e.message : "That photo couldn't be used.");
      }
    },
    goTo(path) {
      setSheet(null);
      const page = pageOf?.(path);
      if (page !== undefined && location.hash !== page) location.hash = page;
      setTimeout(() => {
        const text = visible(`[data-bp-path="${path}"]`) ?? visible(`[data-bp-path^="${path}."]`);
        const photo = visible(`[data-bp-photo="${path}"]`) ?? visible(`[data-bp-photo^="${path}"]`);
        if (text) {
          text.scrollIntoView({ block: "center" });
          text.focus();
        } else if (photo) {
          photo.scrollIntoView({ block: "center" });
          setSheet({ kind: "photo", path: photo.dataset.bpPhoto! });
        } else toast("That one is on another page.");
      }, 180);
    },
  };

  // while editing, taps edit: links, buttons and the booking panel stay shut
  const edRef = useRef(ed);
  edRef.current = ed;
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (!t || t.closest(".bp-ui")) return;
      const photo = t.closest<HTMLElement>("[data-bp-photo]");
      if (photo) {
        e.preventDefault();
        e.stopPropagation();
        edRef.current.openSheet({ kind: "photo", path: photo.dataset.bpPhoto! });
        return;
      }
      if (t.closest("[data-bp-path]") || t.closest("summary")) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const a = t.closest("a");
      const href = a?.getAttribute("href") ?? "";
      if (a && href.startsWith("#/") && !href.includes("book")) return; // moving between his pages
      const to = a ? routeOfRef.current?.(href) : undefined;
      if (to) {
        e.preventDefault();
        e.stopPropagation();
        location.hash = to.replace(/^#/, "");
        window.scrollTo(0, 0);
        return;
      }
      if (t.closest("a, button, label, [role=button], video, dialog")) {
        e.preventDefault();
        e.stopPropagation();
        edRef.current.toast(a ? "Links don't open while you're editing." : "Buttons don't work while you're editing.");
        return;
      }
      // text without corner ticks isn't his to change here: say so, rather than nothing happening
      if (t.closest(".bp-site") && (t.textContent ?? "").trim() && !window.getSelection()?.toString()) {
        edRef.current.toast("Only the parts with corner marks can be changed here. Ask Blueprint about the rest.");
      }
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  // every FAQ answer open, so it can be edited
  useEffect(() => {
    document.querySelectorAll<HTMLDetailsElement>(".bp-site details:not([open])").forEach((d) => (d.open = true));
  });

  return (
    <EdCtx.Provider value={ed}>
      <div className="bp-editing">
        <Bar />
        <Toast msg={msg} />
        <div className="bp-site">
          {urls && (
            <EditProvider content={draft} resolveSrc={photoUrl} editing parts={parts}>
              {children}
            </EditProvider>
          )}
        </div>
        <Measure />
        <SheetHost />
      </div>
    </EdCtx.Provider>
  );
}
