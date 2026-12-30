import { useEffect } from "react";
import { EditImage, EditText, useEdit, usePhoto } from "@blueprint/editor";
import { img, site, steps, type faqs as Faqs, type fees as Fees, type gettingHere as GettingHere, type hours as Hours } from "../content";
import { BookingFallback, loadZoneee, useStuck, ZoneeeWidget } from "./A-booking";
import { CtaBand, Eyebrow, h2, Pill, Reveal } from "./A-ui";

/* A's inner pages: New patients (the steps, fees and FAQ), Contact (hours,
   the map, getting here) and, on the live site, Book now (his Zoneee
   booking widget on its own page, at the /book-now address his old site and Google
   profile already use). Everything here is his own content. */

export function PageHead({ eyebrow, eyebrowHref, title, lead, children }: { eyebrow: string; eyebrowHref?: string; title: React.ReactNode; lead: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-[1240px] px-5 pb-12 pt-12 md:px-8 md:pb-16 md:pt-20">
      <Eyebrow>
        {eyebrowHref ? (
          <a href={eyebrowHref} className="underline decoration-[var(--accent)] decoration-2 underline-offset-4 hover:text-[var(--ink)]">
            {eyebrow}
          </a>
        ) : (
          eyebrow
        )}
      </Eyebrow>
      <h1 className="display mt-4 max-w-[16ch] text-[clamp(2.6rem,6vw,5.2rem)] font-medium leading-[1] tracking-[-0.03em]">{title}</h1>
      <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-[var(--soft)]">{lead}</p>
      {children}
    </section>
  );
}

/* His photos for a step, as he took them: one landscape full width, one
   portrait kept narrow, or a landscape and a portrait side by side at one
   height (widths in proportion, so neither is cropped much). */
function StepPhotos({ names }: { names: string[] }) {
  const cls = "h-full w-full rounded-[18px] object-cover";
  if (names.length === 1) return <OneStepPhoto name={names[0]} />;
  return (
    <div className="mt-5 grid h-[200px] max-w-[56ch] grid-cols-[3fr_2fr] gap-3 sm:h-[260px]">
      {names.map((n) => (
        <EditImage key={n} path={`photos.steps.${n}`} loading="lazy" decoding="async" className={cls} />
      ))}
    </div>
  );
}

function OneStepPhoto({ name }: { name: string }) {
  const p = usePhoto(`photos.steps.${name}`);
  const portrait = (p.h ?? 0) > (p.w ?? 0);
  return (
    <EditImage
      path={`photos.steps.${name}`}
      loading="lazy"
      decoding="async"
      className={`mt-5 rounded-[18px] object-cover ${portrait ? "aspect-[3/4] w-full max-w-[300px]" : "aspect-video w-full max-w-[56ch]"}`}
    />
  );
}

// which of his step photos go with which step (steps 1, 2, 4 and 5)
const stepPhotoNames: Record<number, string[]> = { 0: ["consultation"], 1: ["examination"], 3: ["findings"], 4: ["careWide", "careTall"] };

export function NewPatients() {
  const fees = useEdit<typeof Fees>("fees");
  const faqs = useEdit<typeof Faqs>("faqs");
  return (
    <>
      <PageHead
        eyebrow="New patients"
        title={<EditText path="pages.newPatients.heading" />}
        lead={<EditText path="pages.newPatients.intro" />}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Pill href={site.book}>Book your consultation</Pill>
          <Pill href={`tel:${site.tel}`} ghost>
            Call <EditText path="basics.phone" />
          </Pill>
        </div>
        {/* his own video for new patients; he speaks in it, so sound and controls, and it waits to be played */}
        <figure className="mt-12 max-w-[880px]">
          <video
            src={img.newPatient}
            poster={img.newPatientPoster}
            controls
            playsInline
            preload="none"
            width={1280}
            height={720}
            className="aspect-video w-full rounded-[22px] bg-[var(--ink)] object-cover"
          />
          <figcaption className="mt-3 text-[15px] text-[var(--soft)]">Dr Ka Kin's video for new patients</figcaption>
        </figure>
      </PageHead>

      {/* the five steps: a real sequence, so the numbers mean something */}
      <section className="mx-auto max-w-[1240px] px-5 pb-20 md:px-8 md:pb-28">
        {/* the examination clip lives on Home only; here his step photos carry it */}
        <ol className="max-w-[820px]">
          {steps.map((_, i) => (
            <Reveal key={i} delay={i * 0.04}>
              <li className="grid grid-cols-[3.2rem_1fr] gap-x-4 border-t border-[var(--line)] py-7 md:grid-cols-[4.5rem_1fr]">
                <span className="display text-[2.6rem] font-medium leading-none md:text-[3.4rem]" aria-hidden>
                  {i + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--accent-ink)]"><EditText path={`pages.newPatients.steps.${i}.when`} /></p>
                  <h2 className="display mt-1 text-2xl font-medium"><EditText path={`pages.newPatients.steps.${i}.step`} /></h2>
                  <p className="mt-2 max-w-[56ch] leading-relaxed text-[var(--soft)]"><EditText path={`pages.newPatients.steps.${i}.text`} /></p>
                  {stepPhotoNames[i] && <StepPhotos names={stepPhotoNames[i]} />}
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* fees, shown openly */}
      <section id="fees" className="bg-[var(--panel)]">
        <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
          <Eyebrow>Fees</Eyebrow>
          <h2 className={`${h2} max-w-[18ch]`}>What it costs, before you book</h2>
          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
            {fees.lead.map((f, i) => (
              <Reveal
                key={i}
                delay={i * 0.08}
                className={`rounded-[22px] p-7 md:p-9 ${i === 0 ? "bg-[var(--ink)] text-[var(--paper)]" : "bg-[var(--paper)]"}`}
              >
                <p className={`text-sm font-semibold uppercase tracking-[0.12em] ${i === 0 ? "opacity-70" : "text-[var(--accent-ink)]"}`}><EditText path={`fees.lead.${i}.who`} /></p>
                <p className="display mt-2 text-2xl font-medium"><EditText path={`fees.lead.${i}.item`} /></p>
                <p className="display mt-6 text-[4.5rem] font-medium leading-none"><EditText path={`fees.lead.${i}.price`} /></p>
                <p className={`mt-5 max-w-[42ch] leading-relaxed ${i === 0 ? "opacity-80" : "text-[var(--soft)]"}`}><EditText path={`fees.lead.${i}.note`} /></p>
              </Reveal>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            {fees.rest.map((f, i) => (
              <Reveal key={i} delay={(i + 2) * 0.08} className="flex items-start justify-between gap-6 rounded-[22px] bg-[var(--paper)] p-7">
                <div>
                  <p className="display text-xl font-medium"><EditText path={`fees.rest.${i}.item`} /></p>
                  <p className="mt-1 leading-relaxed text-[var(--soft)]"><EditText path={`fees.rest.${i}.note`} /></p>
                </div>
                <p className="display text-[2.4rem] font-medium leading-none"><EditText path={`fees.rest.${i}.price`} /></p>
              </Reveal>
            ))}
          </div>
          <ul className="mt-8 grid max-w-[880px] gap-3 text-[var(--soft)] md:grid-cols-2 md:gap-8">
            {fees.notes.map((n, i) => (
              <li key={n} className="leading-relaxed">
                <EditText path={`fees.notes.${i}`} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* his FAQ; native disclosure, so it works without JavaScript and with a keyboard */}
      <section id="faq" className="mx-auto grid max-w-[1240px] scroll-mt-28 grid-cols-1 gap-10 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow>Questions</Eyebrow>
          <h2 className={h2}>Before you come in</h2>
          <p className="mt-4 max-w-[34ch] leading-relaxed text-[var(--soft)]">
            Anything else, call <EditText path="basics.phone" /> or email{" "}
            <a href={`mailto:${site.email}`} className="underline decoration-[var(--accent)] decoration-2 underline-offset-4">
              <EditText path="basics.email" />
            </a>
            .
          </p>
        </div>
        <div className="lg:col-span-8">
          {faqs.map((f, i) => (
            <details key={i} className="faq group border-t border-[var(--line)] last:border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold">
                <EditText path={`faqs.${i}.q`} />
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[var(--ink)]/25 transition-transform group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <p className="max-w-[60ch] pb-6 leading-relaxed text-[var(--soft)]"><EditText path={`faqs.${i}.a`} /></p>
            </details>
          ))}
        </div>
      </section>

      <CtaBand />
    </>
  );
}

const today = (new Date().getDay() + 6) % 7; // hours[] starts on Monday

export function Contact() {
  const hours = useEdit<typeof Hours>("hours");
  const gettingHere = useEdit<typeof GettingHere>("gettingHere");
  return (
    <>
      <PageHead
        eyebrow="Contact"
        title="Find us at 3 Sheridan Road"
        lead={<EditText path="pages.contact.intro" />}
      />

      <section className="mx-auto grid max-w-[1240px] grid-cols-1 gap-10 px-5 pb-20 md:px-8 lg:grid-cols-12 lg:gap-8">
        <div className="grid content-start gap-8 lg:col-span-5">
          <div className="flex flex-wrap gap-3">
            <Pill href={site.book}>Book online</Pill>
            <Pill href={`tel:${site.tel}`} ghost>
              Call <EditText path="basics.phone" />
            </Pill>
          </div>

          <dl className="grid gap-5">
            <div>
              <dt className="font-semibold">Address</dt>
              <dd className="mt-1 text-[var(--soft)]">
                {site.address[0]}, {site.address[1]} {site.address[2]}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Email</dt>
              <dd className="mt-1">
                <a href={`mailto:${site.email}`} className="underline decoration-[var(--accent)] decoration-2 underline-offset-4">
                  <EditText path="basics.email" />
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Instagram</dt>
              <dd className="mt-1">
                <a href={site.instagramUrl} target="_blank" rel="noopener" className="underline decoration-[var(--accent)] decoration-2 underline-offset-4">
                  @{site.instagram}
                </a>
              </dd>
            </div>
          </dl>

          <div>
            <h2 className="display text-2xl font-medium">Opening hours</h2>
            <table className="mt-4 w-full text-left">
              <tbody>
                {hours.map((h, i) => (
                  <tr key={h.d} className={`border-t border-[var(--line)] ${i === today ? "font-semibold" : ""}`}>
                    <th scope="row" className="py-2.5 pr-4 font-[inherit]">
                      {h.d}
                      {i === today && <span className="ml-2 rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-semibold text-[var(--ink)]">Today</span>}
                    </th>
                    <td className="py-2.5 text-[var(--soft)]">
                      <EditText path={`hours.${i}.h`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-7">
          <Reveal>
            <figure className="relative overflow-hidden rounded-[22px] border border-[var(--line)]">
              <img src={img.map} alt="Map of Ham, Richmond, with Core Chiro on Sheridan Road" width={1200} height={900} className="aspect-[4/3] w-full object-cover" />
              {/* the pin sits at the image centre, where the crop put his door */}
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full" aria-hidden>
                <svg viewBox="0 0 32 42" className="h-11 w-auto drop-shadow-[0_6px_10px_rgba(23,51,43,0.35)]">
                  <path d="M16 41C16 41 30 26 30 15.5A14 14 0 0 0 2 15.5C2 26 16 41 16 41Z" fill="var(--accent)" stroke="var(--ink)" strokeWidth="2" />
                  <circle cx="16" cy="15.5" r="5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
                </svg>
              </span>
              <span className="absolute left-1/2 top-1/2 mt-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--ink)] px-3 py-1.5 text-sm font-semibold text-[var(--paper)]">
                Core Chiro
              </span>
              <figcaption className="absolute bottom-2 right-3 text-xs text-[var(--soft)]">
                ©{" "}
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" className="underline">
                  OpenStreetMap
                </a>{" "}
                contributors
              </figcaption>
            </figure>
          </Reveal>
          <div className="mt-4 flex flex-wrap gap-3">
            <Pill href={site.maps} ghost>
              Open in Google Maps
            </Pill>
            <Pill href={site.directions} ghost>
              Directions
            </Pill>
          </div>
          <div className="mt-6 rounded-[22px] bg-[var(--panel)] p-6">
            <h2 className="display text-2xl font-medium">Getting here</h2>
            <dl className="mt-4 grid gap-4">
              {gettingHere.map((g, i) => (
                <div key={i}>
                  <dt className="font-semibold"><EditText path={`gettingHere.${i}.k`} /></dt>
                  <dd className="mt-1 leading-relaxed text-[var(--soft)]"><EditText path={`gettingHere.${i}.v`} /></dd>
                </div>
              ))}
            </dl>
          </div>
          {/* his clip of walking in to the practice; it has sound, so it waits to be played */}
          <figure className="mt-6 max-w-[440px]">
            <video
              src={img.arrival}
              poster={img.arrivalPoster}
              controls
              playsInline
              preload="none"
              width={716}
              height={720}
              className="aspect-square w-full rounded-[22px] bg-[var(--ink)] object-cover"
            />
            <figcaption className="mt-3 text-[15px] text-[var(--soft)]">Arriving at Core Chiro</figcaption>
          </figure>
        </div>
      </section>

    </>
  );
}

export function BookPage() {
  const price = useEdit<string>("fees.lead.0.price");
  useEffect(loadZoneee, []);
  const { widget, stuck } = useStuck(true);
  return (
    <>
      <PageHead
        eyebrow="Book"
        title="Book with Dr Ka Kin"
        lead={`New here? Book a new patient consultation (${price}): a full history and examination, so Ka Kin can find the cause before any treatment.`}
      />
      <section id="book" className="mx-auto max-w-[1240px] scroll-mt-28 px-5 pb-20 md:px-8">
        <div className="rounded-[22px] border border-[var(--line)] bg-white/60 p-4 md:p-8">
          {/* hide a wrapper we own, not the div Zoneee draws into */}
          <div ref={widget} hidden={stuck}>
            <ZoneeeWidget />
          </div>
          {stuck && <BookingFallback />}
          <noscript>
            <p>The booking form needs JavaScript. Call <EditText path="basics.phone" /> or email <EditText path="basics.email" /> to book.</p>
          </noscript>
        </div>
        <p className="mt-6 text-[var(--soft)]">
          Rather talk first? Call{" "}
          <a href={`tel:${site.tel}`} className="font-semibold text-[var(--ink)] underline decoration-[var(--accent)] decoration-2 underline-offset-4">
            <EditText path="basics.phone" />
          </a>
          .
        </p>
      </section>
    </>
  );
}
