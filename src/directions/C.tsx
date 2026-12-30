import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { img, reasons, site, visit } from "../content";
import { Logo, Ph } from "../shared";

/* ------------------------------------------------------------------ */
/* C · Richmond Calm                                                    */
/* The thesis is the local family practice: daylight, the park greens of */
/* Richmond and Ham, and photographs leading. It leans hardest on the    */
/* new photos, so the hero shows where they go.                          */
/* Signature: the age line, "a few days old to their nineties", with a   */
/* marker that walks along it as you scroll.                             */
/* ------------------------------------------------------------------ */

const spring = { type: "spring" as const, stiffness: 240, damping: 30 };
const ages = ["A few days old", "Children", "Teenagers", "Parents", "Grandparents", "Their nineties"];

function AgeLine() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 40%"] });
  const left = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <section ref={ref} className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-24">
      <h2 className="display max-w-[22ch] text-[clamp(2rem,4.4vw,3.4rem)] font-medium leading-[1.05] tracking-[-0.02em]">
        Ka Kin has looked after patients from a few days old to their nineties.
      </h2>
      <div className="relative mt-14 hidden md:block">
        <div className="h-[3px] rounded-full bg-[var(--line)]" />
        <motion.div className="absolute left-0 top-0 h-[3px] w-full origin-left rounded-full bg-[var(--accent)]" style={{ scaleX: reduce ? 1 : fill }} />
        <motion.span
          className="absolute -top-[9px] h-[21px] w-[21px] -translate-x-1/2 rounded-full border-[3px] border-[var(--accent)] bg-[var(--paper)]"
          style={{ left: reduce ? "100%" : left }}
          aria-hidden
        />
        <ol className="mt-6 grid grid-cols-6">
          {ages.map((a, i) => (
            <li key={a} className={`text-[15px] text-[var(--soft)] ${i === ages.length - 1 ? "text-right" : i ? "text-center" : ""}`}>
              {a}
            </li>
          ))}
        </ol>
      </div>
      <ol className="mt-10 grid grid-cols-2 gap-3 md:hidden">
        {ages.map((a) => (
          <li key={a} className="rounded-full bg-[var(--panel)] px-4 py-2 text-center text-[15px]">
            {a}
          </li>
        ))}
      </ol>
      <p className="mt-10 max-w-[56ch] text-lg leading-relaxed text-[var(--soft)]">
        It's a family practice, so family members are welcome to come along. Under-16s come with a parent or guardian.
      </p>
    </section>
  );
}

export default function DirectionC() {
  const reduce = useReducedMotion();
  const cards = [
    { n: "First visit", title: "Talk, then examine", text: `${visit[0].text} ${visit[1].text} X-rays only if needed.` },
    { n: "Second visit", title: "Your report, and your first adjustment", text: visit[3].text },
    { n: "After that", title: "Care that fits your life", text: visit[4].text },
  ];
  return (
    <div className="dC pb-20 md:pb-0">
      <div className="bg-[var(--accent)] px-5 py-2.5 text-center text-[15px] text-white">
        {site.offer}, with no obligation.{" "}
        <a href={site.book} className="font-medium underline underline-offset-4">
          Book now
        </a>
      </div>

      <header className="sticky top-0 z-40 bg-[var(--paper)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-5 py-3 md:px-8">
          <a href="#/C" className="text-[var(--ink)]">
            <Logo h={42} />
          </a>
          <nav className="hidden items-center gap-7 text-[16px] lg:flex">
            {["About", "Conditions", "New patients", "Fees", "Find us"].map((l) => (
              <a key={l} href="#/C" className="text-[var(--soft)] hover:text-[var(--ink)]">
                {l}
              </a>
            ))}
          </nav>
          <a href={site.book} className="hidden h-11 items-center rounded-2xl bg-[var(--accent)] px-5 font-medium text-white sm:inline-flex">
            Book now
          </a>
        </div>
      </header>

      {/* hero: the photo leads, the card sits on it */}
      <section className="mx-auto max-w-[1240px] px-3 pt-3 md:px-6">
        <div className="relative overflow-hidden rounded-[28px]">
          <motion.img
            src={img.room}
            alt="The treatment room at Core Chiro"
            className="h-[62vh] min-h-[440px] w-full object-cover md:h-[78vh]"
            initial={reduce ? false : { scale: 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
          />
          <span className="absolute right-4 top-4 rounded-full bg-white/85 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink)]">
            Placeholder photo: Ka Kin to supply
          </span>
          <motion.div
            className="absolute inset-x-3 bottom-3 rounded-[22px] bg-[var(--paper)] p-6 md:inset-x-auto md:bottom-6 md:left-6 md:max-w-[560px] md:p-8"
            initial={reduce ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: 0.35 }}
          >
            <h1 className="display text-[clamp(2rem,4.6vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.02em]">
              Chiropractic for the whole family, in Richmond.
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-[var(--soft)]">
              {site.welcome.replace("My goal is", "Ka Kin's goal is")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={site.book} className="inline-flex h-12 items-center rounded-2xl bg-[var(--accent)] px-5 font-medium text-white">
                Book your free consultation
              </a>
              <a href={`tel:${site.tel}`} className="inline-flex h-12 items-center rounded-2xl bg-[var(--panel)] px-5 font-medium">
                Call {site.phone}
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-8 px-5 py-16 md:grid-cols-12 md:px-8">
        <img src={img.portrait} alt="Dr Ka Kin Lee" className="h-40 w-40 rounded-full object-cover md:col-span-2 md:h-44 md:w-44" />
        <div className="md:col-span-5 md:col-start-3 md:pl-4">
          <p className="display text-2xl font-medium">{site.practitioner}</p>
          <p className="mt-1 text-[var(--soft)]">Doctor of Chiropractic · MChiro, first-class honours</p>
          <p className="mt-3 text-sm text-[var(--soft)]">
            ★★★★★ <Ph inline>Google rating and review count</Ph>
          </p>
        </div>
        <ul className="grid gap-2.5 md:col-span-5">
          {reasons.map((r) => (
            <li key={r} className="flex items-start gap-3">
              <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden />
              {r}
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-[var(--panel)]">
        <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-24">
          <h2 className="display max-w-[20ch] text-[clamp(2rem,4.4vw,3.4rem)] font-medium leading-[1.05] tracking-[-0.02em]">
            Your first visit, step by step
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            {cards.map((c, i) => (
              <motion.div
                key={c.n}
                className="rounded-[22px] bg-[var(--paper)] p-6 md:p-7"
                initial={reduce ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ ...spring, delay: i * 0.08 }}
              >
                <p className="font-medium text-[var(--accent)]">{c.n}</p>
                <h3 className="display mt-2 text-2xl font-medium leading-snug">{c.title}</h3>
                <p className="mt-3 leading-relaxed text-[var(--soft)]">{c.text}</p>
              </motion.div>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Ph className="aspect-[16/9] rounded-[22px]">A photo of Ka Kin with a patient (with their consent)</Ph>
            <Ph className="aspect-[16/9] rounded-[22px]">The entrance, so first-timers recognise it</Ph>
          </div>
        </div>
      </section>

      <AgeLine />

      <footer className="mx-auto max-w-[1240px] px-5 py-10 text-sm text-[var(--soft)] md:px-8">
        Preview: direction C, hero, first visit and the age line. Fees, reviews, hours and FAQ follow in the full build.
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 gap-2 bg-[var(--paper)] p-3 shadow-[0_-8px_24px_-16px_rgba(28,42,33,0.5)] md:hidden">
        <a href={`tel:${site.tel}`} className="grid h-12 place-items-center rounded-2xl bg-[var(--panel)] font-medium">
          Call
        </a>
        <a href={site.book} className="grid h-12 place-items-center rounded-2xl bg-[var(--accent)] font-medium text-white">
          Free consultation
        </a>
      </div>
    </div>
  );
}
