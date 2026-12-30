import { useRef, useState, type MouseEvent } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { EditAdd, EditImage, EditProvider, EditText, useEdit, type Photo } from "@blueprint/editor";
import { img, reasons, site, type reviews as ReviewList } from "../content";
import { editable, resolveSrc } from "../editable";
import { Logo, useHashPage } from "../shared";
import { Picker } from "../spine";
import { BookingPanel } from "./A-booking";
import { BookPage, Contact, NewPatients } from "./A-pages";
import { conditionHref, Conditions } from "./A-conditions";
import { CtaBand, Eyebrow, h2, pageHref, pages, Pill, Reveal, SiteFooter, spring } from "./A-ui";

/* ------------------------------------------------------------------ */
/* A · Healthy Family                                                   */
/* The thesis is the man and his name: Ka Kin means "healthy family".   */
/* Founder-led like Northwood, but pine and celadon instead of navy and */
/* gold, and a book serif (Literata) used plainly, with no italic trick. */
/* Signature: his story as a line that draws itself as you scroll.       */
/* Three pages, as Douglas proposed to Ka Kin: Home, New patients and    */
/* Contact (#/A, #/A/new-patients, #/A/contact).                         */
/* ------------------------------------------------------------------ */

function Story() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const draw = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const chapters = useEdit<unknown[]>("pages.home.story");
  return (
    <section className="bg-[var(--ink)] text-[var(--paper)]">
      <div ref={ref} className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] opacity-70">His story</p>
        <h2 className="display mt-3 max-w-[18ch] text-[clamp(2rem,4.4vw,3.6rem)] font-medium leading-[1.05] tracking-[-0.02em]">
          <EditText path="pages.home.storyHeading" />
        </h2>
        <div className="relative mt-14">
          {/* the line: horizontal on desktop, vertical on phones */}
          <svg className="absolute left-0 top-[7px] hidden h-[2px] w-full md:block" preserveAspectRatio="none" viewBox="0 0 100 2" aria-hidden>
            <line x1="0" y1="1" x2="100" y2="1" stroke="currentColor" strokeOpacity={0.18} strokeWidth={2} />
            <motion.line x1="0" y1="1" x2="100" y2="1" stroke="var(--accent)" strokeWidth={2} style={{ pathLength: reduce ? 1 : draw }} />
          </svg>
          <ol className="grid grid-cols-1 gap-10 md:grid-cols-4 md:gap-8">
            {chapters.map((_, i) => (
              <motion.li
                key={i}
                className="relative pl-8 md:pl-0 md:pt-10"
                initial={reduce ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-15%" }}
                transition={{ ...spring, delay: i * 0.12 }}
              >
                <span className="absolute left-0 top-1 h-4 w-4 rounded-full border-2 border-[var(--accent)] bg-[var(--ink)] md:top-0" aria-hidden />
                <p className="text-sm font-semibold uppercase tracking-[0.12em] opacity-60"><EditText path={`pages.home.story.${i}.when`} /></p>
                <h3 className="display mt-2 text-xl font-medium leading-snug"><EditText path={`pages.home.story.${i}.title`} /></h3>
                <p className="mt-2 leading-relaxed opacity-75"><EditText path={`pages.home.story.${i}.text`} /></p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Reviews() {
  const reviews = useEdit<typeof ReviewList>("reviews.reviews");
  return (
    <section className="bg-[var(--panel)]">
      <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Reviews</Eyebrow>
            <h2 className={h2}>
              <EditText path="reviews.google.rating" /> on Google, from <EditText path="reviews.google.count" /> reviews
            </h2>
          </div>
          <a href={site.maps} target="_blank" rel="noopener" className="font-semibold underline decoration-[var(--accent)] decoration-2 underline-offset-4">
            Read them on Google
          </a>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {reviews.map((r, i) => (
            <Reveal key={i} delay={i * 0.08} className="flex flex-col rounded-[22px] bg-[var(--paper)] p-7">
              <p className="text-[var(--accent-ink)]" aria-label="5 out of 5 stars">
                ★★★★★
              </p>
              <blockquote className="mt-4 flex-1 leading-relaxed">“<EditText path={`reviews.reviews.${i}.text`} />”</blockquote>
              <p className="mt-6 font-semibold"><EditText path={`reviews.reviews.${i}.name`} /></p>
              <p className="text-sm text-[var(--soft)]">Google review</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Home() {
  const reduce = useReducedMotion();
  const gallery = useEdit<Photo[]>("photos.gallery");
  const item = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: spring } };
  // the short version; the full steps are on New patients
  // the visit numbers stay fixed; the words are his
  const groups = ["1", "2", "Then"].map((n, i) => ({ n, path: `pages.home.visitCards.${i}` }));
  return (
    <>
      <section className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-12 px-5 pb-16 pt-10 md:grid-cols-12 md:gap-8 md:px-8 md:pt-16">
        <motion.div
          className="md:col-span-7"
          initial={reduce ? false : "hidden"}
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } }}
        >
          <motion.p variants={item} className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--soft)]">
            {site.practitioner} · Family chiropractor, {site.area}
          </motion.p>
          <motion.h1 variants={item} className="display mt-5 text-[clamp(2.8rem,7vw,6.2rem)] font-medium leading-[0.98] tracking-[-0.03em]">
            <EditText path="basics.heroLead" />{" "}
            <span className="relative whitespace-nowrap">
              <EditText path="basics.heroUnderlined" />
              <motion.svg
                viewBox="0 0 300 14"
                preserveAspectRatio="none"
                className="absolute -bottom-1 left-0 h-[0.14em] w-full"
                aria-hidden
              >
                <motion.path
                  d="M2 9 C 60 3, 140 3, 298 8"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={5}
                  strokeLinecap="round"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.7 }}
                />
              </motion.svg>
            </span>
          </motion.h1>
          <motion.p variants={item} className="mt-7 max-w-[44ch] text-lg leading-relaxed text-[var(--soft)]">
            <EditText path="basics.heroIntro" />
          </motion.p>
          <motion.div variants={item} className="mt-8 flex flex-wrap gap-3">
            <Pill href={site.book}>Book your consultation</Pill>
            <Pill href={`tel:${site.tel}`} ghost>
              Call <EditText path="basics.phone" />
            </Pill>
          </motion.div>
          <motion.p variants={item} className="mt-5 text-sm text-[var(--soft)]">
            <span aria-hidden>★★★★★</span> <EditText path="reviews.google.rating" /> on Google · <EditText path="reviews.google.count" /> reviews
          </motion.p>
        </motion.div>

        <motion.figure
          className="relative mx-auto w-full max-w-[420px] md:col-span-5"
          initial={reduce ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 30, delay: 0.2 }}
        >
          <span className="absolute -right-4 -top-4 h-28 w-28 rounded-full bg-[var(--accent)]/80 md:-right-8" aria-hidden />
          <EditImage path="photos.hero" className="relative aspect-[4/5] w-full rounded-t-full object-cover object-[50%_30%]" />
          <figcaption className="absolute -bottom-5 left-4 rounded-2xl bg-[var(--paper)] px-4 py-3 shadow-[0_10px_30px_-12px_rgba(23,51,43,0.45)]">
            <p className="display text-lg font-medium leading-tight">{site.practitioner}</p>
            <p className="text-sm text-[var(--soft)]">MChiro (Hons) · GCC registered</p>
          </figcaption>
        </motion.figure>
      </section>

      <section className="border-y border-[var(--line)]">
        <ul className="mx-auto grid max-w-[1240px] grid-cols-1 gap-x-8 gap-y-3 px-5 py-7 sm:grid-cols-2 md:px-8 lg:grid-cols-4">
          {reasons.map((r) => (
            <li key={r} className="flex items-start gap-3 font-medium">
              <svg viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 shrink-0" aria-hidden>
                <circle cx="10" cy="10" r="9" fill="var(--panel)" />
                <path d="M6 10.5l2.6 2.5L14 7.5" fill="none" stroke="var(--ink)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {r}
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--soft)]">New patients</p>
        <h2 className="display mt-3 max-w-[20ch] text-[clamp(2rem,4.4vw,3.6rem)] font-medium leading-[1.05] tracking-[-0.02em]">
          <EditText path="pages.home.visitHeading" />
        </h2>
        <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-[var(--soft)]">
          <EditText path="pages.home.visitIntro" />
        </p>
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {/* Ka Kin's own clip of the examination; poster only under reduced motion */}
          <motion.figure
            className="relative overflow-hidden rounded-[22px] bg-[var(--ink)]"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={spring}
          >
            <video
              src={img.exam}
              poster={img.examPoster}
              muted
              playsInline
              loop={!reduce}
              autoPlay={!reduce}
              controls={!!reduce}
              preload={reduce ? "none" : "auto"}
              width={608}
              height={1080}
              className="aspect-[9/16] h-full w-full object-cover md:aspect-auto md:min-h-[420px]"
              aria-label="Ka Kin examining a patient's spine"
            />
            <figcaption className="absolute left-3 top-3 rounded-full bg-[var(--paper)] px-3 py-1.5 text-sm font-semibold">
              Visit 1: the examination
            </figcaption>
          </motion.figure>
          {groups.map((g, i) => (
            <motion.div
              key={g.n}
              className="rounded-[22px] bg-[var(--panel)] p-6 md:p-7"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ ...spring, delay: (i + 1) * 0.08 }}
            >
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--soft)]">{g.n === "Then" ? "After that" : `Visit ${g.n}`}</p>
              <p className="display mt-1 text-[3.4rem] font-medium leading-none">{g.n}</p>
              <h3 className="display mt-4 text-2xl font-medium"><EditText path={`${g.path}.title`} /></h3>
              <p className="mt-3 leading-relaxed text-[var(--soft)]"><EditText path={`${g.path}.text`} /></p>
            </motion.div>
          ))}
        </div>
        <a href={pageHref("new-patients")} className="mt-8 inline-flex items-center gap-2 font-semibold underline decoration-[var(--accent)] decoration-2 underline-offset-4">
          What to expect, step by step <span aria-hidden>→</span>
        </a>
      </section>

      {/* Ka Kin's own photos of the room, as he sent them */}
      <section className="mx-auto max-w-[1240px] px-5 pb-20 md:px-8 md:pb-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--soft)]">The practice</p>
            <h2 className="display mt-3 text-[clamp(2rem,4.4vw,3.6rem)] font-medium leading-[1.05] tracking-[-0.02em]">
              Inside 3 Sheridan Road
            </h2>
          </div>
          <p className="max-w-[34ch] leading-relaxed text-[var(--soft)]">
            {site.address[0]}, {site.address[1]} {site.address[2]}. A family practice, run by Ka Kin himself.
          </p>
        </div>
        {/* two rows on desktop, so his clip and the portrait photos each get a
            tile close to their own shape (the clip's action fills its width) */}
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-12 lg:grid-rows-[460px_460px] lg:gap-5">
          {[
            { path: "photos.room.wide", cls: "col-span-2 aspect-[4/3] lg:col-span-7 lg:aspect-auto" },
            { video: true, src: img.officeVisit, poster: img.officeVisitPoster, w: 720, h: 722, alt: "Dr Ka Kin working on a patient's neck and shoulders", cls: "col-span-2 aspect-square lg:col-span-5 lg:aspect-auto" },
            { path: "photos.room.table", cls: "aspect-[3/4] lg:col-span-3 lg:aspect-auto" },
            { path: "photos.room.certificates", cls: "aspect-[3/4] lg:col-span-3 lg:aspect-auto" },
            { path: "photos.room.adjusting", cls: "col-span-2 aspect-[4/3] lg:col-span-6 lg:aspect-auto" },
          ].map((p, i) => {
            const motionProps = {
              initial: reduce ? false : { opacity: 0, y: 24 },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true, margin: "-10%" },
              transition: { ...spring, delay: (i % 3) * 0.08 },
            } as const;
            const cls = `h-full w-full rounded-[22px] object-cover ${p.cls}`;
            // his clip, silent and looping like the examination clip; poster only under reduced motion
            return p.video ? (
              <motion.video
                key={i}
                src={p.src}
                poster={p.poster}
                muted
                playsInline
                loop={!reduce}
                autoPlay={!reduce}
                controls={!!reduce}
                preload={reduce ? "none" : "metadata"}
                width={p.w}
                height={p.h}
                aria-label={p.alt}
                className={`${cls} bg-[var(--ink)] object-top`}
                {...motionProps}
              />
            ) : (
              <EditImage as={motion.img} key={i} path={p.path!} loading="lazy" decoding="async" className={cls} {...motionProps} />
            );
          })}
        </div>
        {/* photos Ka Kin adds himself, shown whole, as he took them */}
        {gallery.length > 0 && (
          <div className={`mt-4 gap-4 lg:mt-5 lg:gap-5 ${gallery.length === 1 ? "max-w-[620px] columns-1" : "columns-2"} ${gallery.length >= 3 ? "lg:columns-3" : ""}`}>
            {gallery.map((p, i) => (
              <figure key={p.src + i} className="mb-4 break-inside-avoid lg:mb-5">
                <EditImage path={`photos.gallery.${i}`} loading="lazy" decoding="async" className="w-full rounded-[22px]" />
                {p.caption && <figcaption className="mt-2 text-sm leading-snug text-[var(--soft)]">{p.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}
        <EditAdd path="photos.gallery" label="Add photos to your gallery" />
      </section>

      <Story />

      {/* the spine from B, in A's pine and coral; it adjusts into line when scrolled to */}
      <section className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--soft)]">Conditions</p>
            <h2 className="display mt-3 text-[clamp(2rem,4.4vw,3.6rem)] font-medium leading-[1.05] tracking-[-0.02em]">
              Where does it hurt?
            </h2>
            <p className="mt-4 max-w-[36ch] text-lg leading-relaxed text-[var(--soft)]">
              Back, neck, shoulders, hips and knees. Tap the spine, or pick an area, to see how Ka Kin can help.
            </p>
            <a href={conditionHref()} className="mt-4 inline-flex items-center gap-2 font-semibold underline decoration-[var(--accent)] decoration-2 underline-offset-4">
              All conditions <span aria-hidden>→</span>
            </a>
            <EditImage
              as={motion.img}
              path="photos.spine"
              loading="lazy"
              decoding="async"
              className="mt-8 aspect-[4/5] w-full max-w-[380px] rounded-[22px] object-cover object-[30%_60%]"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={spring}
            />
          </div>
          <div className="lg:col-span-8">
            <Picker tone="warm" intro={false} more={conditionHref} />
          </div>
        </div>
      </section>

      <Reviews />
      <CtaBand />
    </>
  );
}

export default function DirectionA(props: { page?: string }) {
  return (
    <EditProvider content={editable} resolveSrc={resolveSrc}>
      <Site {...props} />
    </EditProvider>
  );
}

export function Site({ page: fixed }: { page?: string }) {
  const hashPage = useHashPage();
  const page = fixed ?? hashPage;
  const onBookPage = page === "book-now";
  // condition pages sit outside the main nav, so nothing is marked current there
  const current = pages.some((p) => p.id === page) ? page : onBookPage ? "book-now" : page.startsWith("conditions") ? "conditions" : "";
  const [booking, setBooking] = useState(false);
  // every link to his booking page opens the panel instead (a modified click still opens a tab)
  const catchBook = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a");
    if (!a || a.getAttribute("href") !== site.book || "direct" in a.dataset || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    // on the booking page itself the form is already there: go to it
    if (onBookPage) document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
    else setBooking(true);
  };
  return (
    <div className="dA pb-20 md:pb-0" onClickCapture={catchBook}>
      <div className="bg-[var(--ink)] px-5 py-2.5 text-center text-sm text-[var(--paper)]">
        <strong className="font-semibold"><EditText path="basics.offer" />.</strong>{" "}
        <a href={site.book} className="underline decoration-[var(--accent)] underline-offset-4">
          Book it
        </a>
      </div>

      <header className="sticky top-0 z-40 bg-[var(--paper)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-5 py-3 md:px-8">
          <a href={pageHref("")} className="text-[var(--ink)]" aria-label="Core Chiro home">
            <Logo h={42} />
          </a>
          <nav className="hidden items-center gap-7 text-[15px] font-medium md:flex" aria-label="Main">
            {pages.map((p) => (
              <a
                key={p.id}
                href={p.href}
                aria-current={current === p.id ? "page" : undefined}
                className="text-[var(--soft)] hover:text-[var(--ink)] aria-[current=page]:text-[var(--ink)] aria-[current=page]:underline aria-[current=page]:decoration-[var(--accent)] aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
              >
                {p.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-5">
            <a href={`tel:${site.tel}`} className="hidden text-[15px] font-semibold lg:inline">
              <EditText path="basics.phone" />
            </a>
            <a href={site.book} className="hidden h-10 items-center rounded-full bg-[var(--ink)] px-5 text-sm font-semibold text-[var(--paper)] sm:inline-flex">
              Book now
            </a>
          </div>
        </div>
        {/* phones: the same three pages, always visible, no menu to open */}
        <nav className="border-t border-[var(--line)] md:hidden" aria-label="Main">
          <div className="grid grid-cols-3 text-center text-[15px] font-semibold">
            {pages.map((p) => (
              <a
                key={p.id}
                href={p.href}
                aria-current={current === p.id ? "page" : undefined}
                className="grid h-11 place-items-center text-[var(--soft)] aria-[current=page]:text-[var(--ink)] aria-[current=page]:shadow-[inset_0_-3px_0_var(--accent)]"
              >
                {p.label}
              </a>
            ))}
          </div>
        </nav>
      </header>

      <main>
        {onBookPage ? (
          <BookPage />
        ) : page.split("/")[0] === "conditions" ? (
          <Conditions page={page} />
        ) : current === "new-patients" ? (
          <NewPatients />
        ) : current === "contact" ? (
          <Contact />
        ) : (
          <Home />
        )}
      </main>

      <SiteFooter />

      {!onBookPage && <BookingPanel open={booking} onClose={() => setBooking(false)} />}

      <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 gap-2 bg-[var(--paper)] p-3 shadow-[0_-8px_24px_-16px_rgba(23,51,43,0.5)] md:hidden">
        <a href={`tel:${site.tel}`} className="grid h-12 place-items-center rounded-full border border-[var(--ink)]/30 font-semibold">
          Call
        </a>
        <a href={site.book} className="grid h-12 place-items-center rounded-full bg-[var(--ink)] font-semibold text-[var(--paper)]">
          Book now
        </a>
      </div>
    </div>
  );
}
