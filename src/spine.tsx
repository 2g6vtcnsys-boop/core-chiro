import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { conditions, regions, site, type Region } from "./content";

/* "Where does it hurt?": a spine you can tap. It arrives slightly out of
   line and is adjusted into place once, when it first comes into view.
   Colours come from the direction's tokens; `tone` picks the type:
   "clinical" (B: X-ray mono labels) or "warm" (A: Figtree labels, Literata
   headings, pill buttons). */

type Tone = "clinical" | "warm";
type V = { y: number; w: number; h: number; region: Region["id"]; kind: "c" | "t" | "l" | "s" };

// Frontal view, top to bottom: 7 cervical, 12 thoracic, 5 lumbar, sacrum.
function buildSpine(): V[] {
  const out: V[] = [];
  let y = 18;
  for (let i = 0; i < 7; i++) {
    out.push({ y, w: 48 + i * 2.6, h: 13, region: "neck", kind: "c" });
    y += 13 + 5;
  }
  for (let i = 0; i < 12; i++) {
    out.push({ y, w: 62 + i * 1.9, h: 17, region: "shoulder", kind: "t" });
    y += 17 + 5;
  }
  for (let i = 0; i < 5; i++) {
    out.push({ y, w: 90 + i * 3.4, h: 23, region: "lower", kind: "l" });
    y += 23 + 6;
  }
  out.push({ y: y + 2, w: 112, h: 74, region: "hip", kind: "s" });
  return out;
}

const CX = 120;
// deterministic "out of line" offsets, so every load adjusts the same way
const jitter = (i: number) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12345.6789;
  return { x: (a - Math.floor(a) - 0.5) * 22, r: (b - Math.floor(b) - 0.5) * 12 };
};

function Vertebra({ v, on }: { v: V; on: boolean }) {
  const fill = on ? "var(--accent)" : "var(--paper)";
  if (v.kind === "s") {
    // sacrum: a tapering shield, with the coccyx under it
    const t = v.y;
    const d = `M${CX - v.w / 2} ${t} L${CX + v.w / 2} ${t} Q${CX + v.w / 2 - 6} ${t + 34} ${CX + 12} ${t + v.h} L${CX - 12} ${t + v.h} Q${CX - v.w / 2 + 6} ${t + 34} ${CX - v.w / 2} ${t} Z`;
    return (
      <g>
        <path d={d} fill={fill} stroke="var(--ink)" strokeWidth={1.4} strokeLinejoin="round" />
        {[0, 1, 2, 3].map((k) => (
          <g key={k} stroke="var(--ink)" strokeWidth={1.1} opacity={0.55}>
            <circle cx={CX - 16} cy={t + 14 + k * 14} r={2.2} fill="none" />
            <circle cx={CX + 16} cy={t + 14 + k * 14} r={2.2} fill="none" />
          </g>
        ))}
        <path
          d={`M${CX - 7} ${t + v.h + 4} L${CX + 7} ${t + v.h + 4} L${CX} ${t + v.h + 18} Z`}
          fill={fill}
          stroke="var(--ink)"
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      </g>
    );
  }
  const proc = v.kind === "c" ? v.w * 0.3 : v.kind === "t" ? v.w * 0.42 : v.w * 0.34;
  const ph = v.kind === "l" ? 7 : 6;
  return (
    <g>
      {/* transverse processes */}
      <rect
        x={CX - v.w / 2 - proc}
        y={v.y + v.h / 2 - ph / 2}
        width={v.w + proc * 2}
        height={ph}
        rx={ph / 2}
        fill={fill}
        stroke="var(--ink)"
        strokeWidth={1.2}
      />
      {/* body */}
      <rect x={CX - v.w / 2} y={v.y} width={v.w} height={v.h} rx={v.h * 0.38} fill={fill} stroke="var(--ink)" strokeWidth={1.4} />
    </g>
  );
}

function Spine({
  active,
  setActive,
  play,
  tone,
}: {
  active: string | null;
  setActive: (id: string) => void;
  play: boolean;
  tone: Tone;
}) {
  const reduce = useReducedMotion();
  const spine = useMemo(buildSpine, []);
  const [aligned, setAligned] = useState(!!reduce);
  const ranges = useMemo(() => {
    const r: Record<string, { top: number; bottom: number }> = {};
    spine.forEach((v) => {
      const bottom = v.y + v.h + (v.kind === "s" ? 18 : 0);
      r[v.region] = r[v.region]
        ? { top: Math.min(r[v.region].top, v.y), bottom: Math.max(r[v.region].bottom, bottom) }
        : { top: v.y, bottom };
    });
    return r;
  }, [spine]);
  const H = spine[spine.length - 1].y + spine[spine.length - 1].h + 30;
  const label =
    tone === "clinical"
      ? { family: "IBM Plex Mono", size: 11, track: "0.08em", weight: 400, on: 500 }
      : { family: "Figtree", size: 12, track: "0.1em", weight: 600, on: 700 };

  useEffect(() => {
    if (reduce || !play) return;
    const t = setTimeout(() => setAligned(true), 2100);
    return () => clearTimeout(t);
  }, [reduce, play]);

  return (
    <svg viewBox={`0 0 360 ${H}`} className="h-full w-full overflow-visible" aria-hidden>
      {/* discs: the pale gaps between vertebrae */}
      <line x1={CX} y1={14} x2={CX} y2={H - 30} stroke="var(--line)" strokeWidth={10} strokeLinecap="round" />
      {spine.map((v, i) => {
        const j = jitter(i);
        return (
          <motion.g
            key={i}
            style={{ transformOrigin: `${CX}px ${v.y + v.h / 2}px`, transformBox: "view-box", cursor: "pointer" }}
            initial={reduce ? false : { x: j.x, rotate: j.r }}
            animate={play ? { x: 0, rotate: 0 } : undefined}
            transition={{ type: "spring", stiffness: 260, damping: 17, mass: 0.9, delay: 0.35 + i * 0.045 }}
            onClick={() => setActive(v.region)}
          >
            <Vertebra v={v} on={active === v.region} />
          </motion.g>
        );
      })}

      {/* annotations: a bracket and a label per region */}
      {regions.map((r, k) => {
        const g = ranges[r.id];
        const on = active === r.id;
        const x = 232;
        const mid = (g.top + g.bottom) / 2;
        return (
          <g
            key={r.id}
            onClick={() => setActive(r.id)}
            style={{ cursor: "pointer" }}
            opacity={aligned ? 1 : 0}
            className="transition-opacity duration-500"
          >
            <rect x={x - 8} y={g.top - 4} width={140} height={g.bottom - g.top + 8} fill="transparent" />
            <motion.path
              d={`M${x} ${g.top + 2} H${x + 8} V${g.bottom - 2} H${x}`}
              fill="none"
              stroke={on ? "var(--accent)" : "var(--ink)"}
              strokeWidth={on ? 2 : 1.2}
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={aligned ? { pathLength: 1 } : undefined}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: k * 0.08 }}
            />
            <line x1={x + 8} y1={mid} x2={x + 20} y2={mid} stroke={on ? "var(--accent)" : "var(--ink)"} strokeWidth={1.2} />
            <text
              x={x + 26}
              y={mid - 3}
              fontFamily={label.family}
              fontSize={label.size}
              letterSpacing={label.track}
              fill="var(--ink)"
              fontWeight={on ? label.on : label.weight}
            >
              {r.label.split(" & ")[0].toUpperCase()}
            </text>
            <text x={x + 26} y={mid + 12} fontFamily={label.family} fontSize={label.size - 1} letterSpacing="0.04em" fill="var(--soft)">
              {r.levels}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Picker({ tone, intro = true, more }: { tone: Tone; intro?: boolean; more?: (id: string) => string }) {
  const [active, setActive] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  // B's sits in the hero and plays on load; A's waits until it's scrolled to
  const seen = useInView(ref, { once: true, margin: "0px 0px -25% 0px" });
  const r = regions.find((x) => x.id === active) ?? null;
  const warm = tone === "warm";
  return (
    <div ref={ref} className="grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-4">
      <div className="mx-auto h-[440px] w-full max-w-[320px] sm:h-[560px] lg:h-[600px]">
        <Spine active={active} setActive={setActive} play={seen} tone={tone} />
      </div>
      <div className="flex flex-col justify-center">
        {intro && <p className="mono-label text-[var(--soft)]">Where does it hurt?</p>}
        <div className={`${intro ? "mt-3" : ""} flex flex-wrap gap-2`} role="group" aria-label="Choose an area">
          {regions.map((x) => (
            <button
              key={x.id}
              onClick={() => setActive(x.id)}
              aria-pressed={active === x.id}
              className={`rounded-full border px-4 py-2 text-[15px] transition-colors ${warm ? "font-medium" : ""} ${
                active === x.id
                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                  : warm
                    ? "border-[var(--ink)]/25 hover:border-[var(--ink)]"
                    : "border-[var(--line)] bg-white/60 hover:border-[var(--ink)]"
              }`}
            >
              {x.label}
            </button>
          ))}
        </div>
        <div className="mt-5 min-h-[190px]" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {r ? (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0, transition: { type: "spring", stiffness: 420, damping: 34 } }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.14, ease: [0.7, 0, 0.84, 0] } }}
              >
                <p className={warm ? "text-sm font-semibold uppercase tracking-[0.12em] text-[var(--accent-ink)]" : "mono-label text-[var(--accent-ink)]"}>
                  {r.levels}
                </p>
                <h3 className={`display mt-1 text-2xl ${warm ? "font-medium" : "font-bold tracking-tight"}`}>{r.conditions.join(" · ")}</h3>
                <p className="mt-2 max-w-[38ch] leading-relaxed text-[var(--soft)]">{r.text}</p>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                  {more &&
                    conditions
                      .filter((c) => c.region.includes(r.id))
                      .map((c) => (
                        <a key={c.id} href={more(c.id)} className="inline-flex items-center gap-2 font-semibold underline decoration-[var(--accent)] decoration-2 underline-offset-4">
                          {c.name} <span aria-hidden>→</span>
                        </a>
                      ))}
                  <a href={site.book} className="inline-flex items-center gap-2 font-semibold underline decoration-[var(--accent)] decoration-2 underline-offset-4">
                    Book a consultation <span aria-hidden>→</span>
                  </a>
                </div>
              </motion.div>
            ) : (
              <motion.p key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-[34ch] leading-relaxed text-[var(--soft)]">
                Tap the spine or pick an area to see what Ka Kin looks at, in plain English.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
