import { EditText } from "@blueprint/editor";
import { conditionList, conditions, img, site, type Condition } from "../content";
import { PageHead } from "./A-pages";
import { CtaBand, Eyebrow, h2, Pill, Reveal } from "./A-ui";

/* The condition pages: an overview at /conditions/ and one page per
   condition. Linked from Home's spine and the footer, not the main nav
   (the site stays at three main pages, as Ka Kin was told). All claims stay
   inside the CAP/ASA list noted in content.ts. */

const LIVE = !!import.meta.env.VITE_LIVE;
export const conditionHref = (id?: string) =>
  LIVE ? (id ? `/conditions/${id}/` : "/conditions/") : id ? `#/A/conditions/${id}` : "#/A/conditions";

const link = "font-semibold underline decoration-[var(--accent)] decoration-2 underline-offset-4";

function Overview() {
  return (
    <>
      <PageHead
        eyebrow="Conditions"
        title="What Ka Kin helps with"
        lead="Chiropractic deals with problems in the muscles, joints and spine. These are the conditions Ka Kin helps with. Whatever brings you in, your first visit is about finding the cause."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Pill href={site.book}>Book your consultation</Pill>
          <Pill href={`tel:${site.tel}`} ghost>
            Call <EditText path="basics.phone" />
          </Pill>
        </div>
      </PageHead>

      {/* his 19, as photo tiles; the ones with a page of their own link to it */}
      <section className="mx-auto max-w-[1240px] px-5 pb-16 md:px-8 md:pb-24">
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {conditionList.map((c, i) => {
            const body = (
              <>
                <img src={c.img} alt={`Illustration: ${c.alt.charAt(0).toLowerCase()}${c.alt.slice(1)}`} width={960} height={640} loading="lazy" decoding="async" className="aspect-[3/2] w-full object-cover" />
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="display text-xl font-medium leading-snug md:text-2xl">{c.name}</h2>
                  {c.note && <p className="mt-2 leading-relaxed text-[var(--soft)]">{c.note}</p>}
                  {c.page && (
                    <span className={`mt-auto inline-flex items-center gap-2 pt-4 ${link}`}>
                      Read more <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
                    </span>
                  )}
                </div>
              </>
            );
            const tile = "flex h-full flex-col overflow-hidden rounded-[22px] bg-[var(--panel)]";
            return (
              <Reveal key={c.name} delay={(i % 3) * 0.06}>
                <li className="h-full list-none">
                  {c.page ? (
                    <a href={conditionHref(c.page)} className={`group ${tile} transition-colors hover:bg-[var(--line)]/60`}>
                      {body}
                    </a>
                  ) : (
                    <div className={tile}>{body}</div>
                  )}
                </li>
              </Reveal>
            );
          })}
        </ul>
        <p className="mt-4 text-sm text-[var(--soft)]">The photos on this page are illustrations, not patients.</p>
        <p className="mt-10 max-w-[56ch] text-lg leading-relaxed text-[var(--soft)]">
          He sees patients of every age, from a few days old to their nineties, including pregnant women. Not sure whether chiropractic is right for you? Call him before you book.
        </p>
      </section>
      <CtaBand />
    </>
  );
}

function ConditionPage({ c }: { c: Condition }) {
  const others = conditions.filter((x) => x.id !== c.id);
  return (
    <>
      <PageHead eyebrow="Conditions" eyebrowHref={conditionHref()} title={c.h1} lead={c.lead}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Pill href={site.book}>Book your consultation</Pill>
          <Pill href={`tel:${site.tel}`} ghost>
            Call <EditText path="basics.phone" />
          </Pill>
        </div>
      </PageHead>

      <section className="mx-auto grid max-w-[1240px] grid-cols-1 gap-10 px-5 pb-16 md:px-8 md:pb-24 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <h2 className="display text-[clamp(1.7rem,3vw,2.4rem)] font-medium leading-tight">About {c.name.toLowerCase()}</h2>
          {c.about.map((p) => (
            <p key={p.slice(0, 24)} className="mt-5 max-w-[60ch] text-lg leading-relaxed">
              {p}
            </p>
          ))}
        </div>
        <Reveal className="lg:col-span-5">
          <img
            src={img[c.img]}
            alt={c.imgAlt}
            width={1200}
            height={1500}
            loading="lazy"
            decoding="async"
            className="aspect-[4/5] w-full rounded-[22px] object-cover"
          />
        </Reveal>
      </section>

      <section className="bg-[var(--panel)]">
        <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-8 md:py-24">
          <Eyebrow>How Ka Kin helps</Eyebrow>
          <h2 className={`${h2} max-w-[20ch]`}>Finding the cause, then a plan</h2>
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            <Reveal className="rounded-[22px] bg-[var(--paper)] p-7">
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--soft)]">Visit 1</p>
              <h3 className="display mt-2 text-2xl font-medium">Consultation and examination</h3>
              <p className="mt-3 leading-relaxed text-[var(--soft)]">{c.assess} There's no adjustment on this visit.</p>
            </Reveal>
            <Reveal delay={0.08} className="rounded-[22px] bg-[var(--paper)] p-7">
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--soft)]">Visit 2 onwards</p>
              <h3 className="display mt-2 text-2xl font-medium">Your care</h3>
              <p className="mt-3 leading-relaxed text-[var(--soft)]">{c.care}</p>
            </Reveal>
          </div>
          <a href={LIVE ? "/new-patients/" : "#/A/new-patients"} className={`mt-8 inline-flex items-center gap-2 ${link}`}>
            Your first visit, fees and FAQ <span aria-hidden>→</span>
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 py-16 md:px-8 md:py-24">
        <div className="rounded-[22px] border-2 border-[var(--ink)]/15 p-7 md:p-10">
          <h2 className="display text-[clamp(1.6rem,2.8vw,2.2rem)] font-medium leading-tight">When to get medical help first</h2>
          {c.first && <p className="mt-4 max-w-[60ch] text-lg leading-relaxed">{c.first}</p>}
          <p className="mt-4 max-w-[60ch] text-lg leading-relaxed">Call 111, or 999 or go to A&amp;E in an emergency, if you have:</p>
          <ul className="mt-4 grid max-w-[64ch] gap-2 text-lg leading-relaxed">
            {c.urgent.map((u) => (
              <li key={u} className="flex gap-3">
                <span className="mt-[0.7em] h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden />
                {u}
              </li>
            ))}
          </ul>
        </div>

        <nav className="mt-14" aria-label="Other conditions">
          <h2 className="display text-2xl font-medium">Other conditions</h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {others.map((o) => (
              <li key={o.id}>
                <a href={conditionHref(o.id)} className="inline-flex h-11 items-center rounded-full border border-[var(--ink)]/25 px-5 font-medium hover:border-[var(--ink)]">
                  {o.name}
                </a>
              </li>
            ))}
            <li>
              <a href={conditionHref()} className="inline-flex h-11 items-center px-2 font-semibold underline decoration-[var(--accent)] decoration-2 underline-offset-4">
                All conditions
              </a>
            </li>
          </ul>
        </nav>
      </section>
      <CtaBand />
    </>
  );
}

/** page is "conditions" or "conditions/<id>"; unknown ids fall back to the overview. */
export function Conditions({ page }: { page: string }) {
  const id = page.split("/")[1];
  const c = conditions.find((x) => x.id === id);
  return c ? <ConditionPage c={c} /> : <Overview />;
}
