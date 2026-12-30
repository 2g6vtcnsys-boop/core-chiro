import { motion, useReducedMotion } from "motion/react";
import { credentials, img, reasons, site, visit } from "../content";
import { Logo, Ph } from "../shared";
import { Picker } from "../spine";

/* ------------------------------------------------------------------ */
/* B · Specific                                                         */
/* The thesis is precision: Ka Kin examines, finds where it starts, and  */
/* adjusts specifically. The signature is a spine you can tap ("Where    */
/* does it hurt?"), which arrives slightly out of line and is adjusted   */
/* into place once, on load.                                             */
/* ------------------------------------------------------------------ */


function Btn({ href, children, ghost }: { href: string; children: React.ReactNode; ghost?: boolean }) {
  return (
    <motion.a
      href={href}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={
        ghost
          ? "inline-flex h-12 items-center rounded-md border border-[var(--ink)] px-5 font-semibold"
          : "inline-flex h-12 items-center rounded-md bg-[var(--accent)] px-5 font-semibold text-[var(--ink)]"
      }
    >
      {children}
    </motion.a>
  );
}

export default function DirectionB() {
  const reduce = useReducedMotion();
  const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
  };
  return (
    <div className="dB pb-20 md:pb-0">
      {/* offer bar */}
      <div className="bg-[var(--ink)] px-5 py-2 text-center text-[var(--paper)]">
        <p className="mono-label !text-[11px] sm:!text-[12px]">
          {site.offer} · no obligation ·{" "}
          <a href={site.book} className="underline decoration-[var(--accent)] underline-offset-4">
            Book
          </a>
        </p>
      </div>

      {/* nav */}
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--paper)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-3 md:px-8">
          <a href="#/B" className="text-[var(--ink)]">
            <Logo h={40} />
          </a>
          <nav className="hidden items-center gap-7 text-[15px] lg:flex">
            {["About", "Conditions", "New patients", "Fees", "Contact"].map((l) => (
              <a key={l} href="#/B" className="text-[var(--soft)] hover:text-[var(--ink)]">
                {l}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <a href={`tel:${site.tel}`} className="hidden font-mono text-sm md:block">
              {site.phone}
            </a>
            <a href={site.book} className="hidden h-10 items-center rounded-md bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--ink)] sm:inline-flex">
              Book now
            </a>
          </div>
        </div>
      </header>

      {/* hero */}
      <section className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 px-5 pb-16 pt-10 md:px-8 lg:grid-cols-12 lg:gap-8 lg:pt-14">
        <motion.div
          className="lg:col-span-6 lg:pt-6"
          initial={reduce ? false : "hidden"}
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } } }}
        >
          <motion.p variants={item} className="mono-label text-[var(--soft)]">
            Chiropractor · {site.area} TW10
          </motion.p>
          <motion.h1 variants={item} className="display mt-4 text-[clamp(2.6rem,6.2vw,5.4rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
            Specific care, for every age.
          </motion.h1>
          <motion.p variants={item} className="mt-5 max-w-[46ch] text-lg leading-relaxed text-[var(--soft)]">
            {site.practitioner} examines first, finds where the problem starts, then adjusts precisely, for families across Richmond and the surrounding areas.
          </motion.p>
          <motion.ul variants={item} className="mt-6 grid gap-2.5">
            {reasons.map((r) => (
              <li key={r} className="flex items-start gap-3 text-[16px]">
                <span className="mt-[9px] h-[2px] w-4 shrink-0 bg-[var(--accent)]" aria-hidden />
                {r}
              </li>
            ))}
          </motion.ul>
          <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
            <Btn href={site.book}>Book your free consultation</Btn>
            <Btn href={`tel:${site.tel}`} ghost>
              Call {site.phone}
            </Btn>
          </motion.div>
          <motion.p variants={item} className="mt-5 text-sm text-[var(--soft)]">
            ★★★★★ <Ph inline>Google rating and review count</Ph>
          </motion.p>
        </motion.div>
        <div className="lg:col-span-6">
          <Picker tone="clinical" />
        </div>
      </section>

      {/* credentials */}
      <section className="border-y border-[var(--line)] bg-white/50">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {credentials.map((c, i) => (
            <div key={c.k} className={`px-5 py-6 md:px-8 ${i ? "border-t border-[var(--line)] sm:border-t-0 sm:border-l" : ""}`}>
              <p className="display text-2xl font-extrabold tracking-tight">{c.k}</p>
              <p className="mt-1 text-[15px] leading-snug text-[var(--soft)]">{c.v}</p>
            </div>
          ))}
        </div>
      </section>

      {/* first visit */}
      <section className="mx-auto max-w-[1320px] px-5 py-20 md:px-8 md:py-28">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="mono-label text-[var(--soft)]">New patients</p>
            <h2 className="display mt-3 text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">
              What happens at your first visit
            </h2>
            <p className="mt-4 max-w-[40ch] text-lg leading-relaxed text-[var(--soft)]">
              Two visits before any treatment: one to find the cause, one to explain it. No adjustment until you know what's going on.
            </p>
            <a href="#/B" className="mt-6 inline-flex items-center gap-2 font-semibold underline decoration-[var(--accent)] decoration-2 underline-offset-4">
              Everything about your first visit <span aria-hidden>→</span>
            </a>
          </div>
          <ol className="relative lg:col-span-7">
            {/* the spine line the steps hang from */}
            <span className="absolute bottom-3 left-[11px] top-3 w-px bg-[var(--line)]" aria-hidden />
            {visit.map((s, i) => (
              <motion.li
                key={s.step}
                className="relative grid grid-cols-[24px_minmax(0,1fr)] gap-5 pb-8 last:pb-0"
                initial={reduce ? false : { opacity: 0, x: 14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ type: "spring", stiffness: 260, damping: 28, delay: i * 0.06 }}
              >
                <span className="relative z-10 mt-1 grid h-[23px] w-[23px] place-items-center rounded-full border border-[var(--ink)] bg-[var(--paper)] font-mono text-[11px]">
                  {i + 1}
                </span>
                <div>
                  <p className="mono-label text-[var(--accent-ink)]">{s.when}</p>
                  <h3 className="display mt-1 text-xl font-bold tracking-tight">{s.step}</h3>
                  <p className="mt-1 max-w-[52ch] leading-relaxed text-[var(--soft)]">{s.text}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* meet Ka Kin, short */}
      <section className="bg-[var(--ink)] text-[var(--paper)]">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 px-5 py-16 md:grid-cols-12 md:px-8 md:py-20">
          <img src={img.portrait} alt="Dr Ka Kin Lee" className="aspect-[4/5] w-full max-w-[380px] object-cover md:col-span-4" />
          <div className="md:col-span-7 md:col-start-6">
            <p className="mono-label opacity-70">Meet your chiropractor</p>
            <h2 className="display mt-3 text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">
              Ka Kin means &ldquo;healthy family&rdquo;.
            </h2>
            <p className="mt-4 max-w-[52ch] text-lg leading-relaxed opacity-80">
              After nearly ten years in hospitality he changed career at 32, and moved his young family from Hong Kong to the UK to study. He graduated from AECC with first-class honours. Now he looks after Richmond families, from a few days old to their nineties.
            </p>
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-[1320px] px-5 py-10 text-sm text-[var(--soft)] md:px-8">
        Preview: direction B, hero, first visit and a story band. Fees, reviews, hours and FAQ follow in the full build.
      </footer>

      {/* phone: thumb-reach bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 gap-2 border-t border-[var(--line)] bg-[var(--paper)] p-3 md:hidden">
        <a href={`tel:${site.tel}`} className="grid h-12 place-items-center rounded-md border border-[var(--ink)] font-semibold">
          Call
        </a>
        <a href={site.book} className="grid h-12 place-items-center rounded-md bg-[var(--accent)] font-semibold text-[var(--ink)]">
          Free consultation
        </a>
      </div>
    </div>
  );
}
