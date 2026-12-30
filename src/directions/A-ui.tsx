import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { EditText, useEdit } from "@blueprint/editor";
import { conditions, site } from "../content";
import { Logo } from "../shared";

/* Pieces A's three pages share: buttons, section heads, the scroll reveal,
   the closing call to action and the footer. */

export const spring = { type: "spring" as const, stiffness: 260, damping: 30 };

const LIVE = !!import.meta.env.VITE_LIVE;

export const pages = [
  { id: "", label: "Home", href: LIVE ? "/" : "#/A" },
  { id: "new-patients", label: "New patients", href: LIVE ? "/new-patients/" : "#/A/new-patients" },
  { id: "contact", label: "Contact", href: LIVE ? "/contact/" : "#/A/contact" },
];

/** The page being shown. The live site is prerendered per address, so the
    page comes in as a prop; the mock-up reads it from the hash. */
export const pageHref = (id: string) => pages.find((p) => p.id === id)?.href ?? pages[0].href;

export function Pill({ href, children, ghost, light }: { href: string; children: ReactNode; ghost?: boolean; light?: boolean }) {
  const external = href.startsWith("http");
  return (
    <motion.a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener" : undefined}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={
        light
          ? "inline-flex h-12 items-center rounded-full bg-[var(--paper)] px-6 font-semibold text-[var(--ink)]"
          : ghost
            ? "inline-flex h-12 items-center rounded-full border border-current/30 px-6 font-semibold hover:border-current"
            : "inline-flex h-12 items-center rounded-full bg-[var(--ink)] px-6 font-semibold text-[var(--paper)]"
      }
    >
      {children}
    </motion.a>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-sm font-semibold uppercase tracking-[0.14em] text-[var(--soft)] ${className}`}>{children}</p>;
}

export const h2 = "display mt-3 text-[clamp(2rem,4.4vw,3.6rem)] font-medium leading-[1.05] tracking-[-0.02em]";

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ ...spring, delay }}
    >
      {children}
    </motion.div>
  );
}

export function CtaBand() {
  return (
    <section className="bg-[var(--ink)] text-[var(--paper)]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-5 py-16 md:flex-row md:items-end md:justify-between md:px-8 md:py-20">
        <div>
          <h2 className="display max-w-[16ch] text-[clamp(2rem,4.4vw,3.4rem)] font-medium leading-[1.05] tracking-[-0.02em]">
            <EditText path="basics.offer" />.
          </h2>
          <p className="mt-4 max-w-[44ch] text-lg leading-relaxed opacity-80"><EditText path="basics.offerDetail" /></p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Pill href={site.book} light>
            Book your consultation
          </Pill>
          <Pill href={`tel:${site.tel}`} ghost>
            Call <EditText path="basics.phone" />
          </Pill>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  const hours = useEdit<{ d: string; h: string }[]>("hours");
  return (
    <footer className="border-t border-[var(--line)]">
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-10 px-5 py-14 sm:grid-cols-2 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo h={40} />
          <address className="mt-5 not-italic leading-relaxed text-[var(--soft)]">
            {site.address[0]}
            <br />
            {site.address[1]} {site.address[2]}
          </address>
          <a href={site.directions} target="_blank" rel="noopener" className="mt-2 inline-block font-semibold underline decoration-[var(--accent)] decoration-2 underline-offset-4">
            Directions
          </a>
        </div>
        <div className="lg:col-span-3">
          <p className="font-semibold">Get in touch</p>
          <ul className="mt-3 grid gap-2 text-[var(--soft)]">
            <li>
              <a href={`tel:${site.tel}`} className="hover:text-[var(--ink)]"><EditText path="basics.phone" /></a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="hover:text-[var(--ink)]"><EditText path="basics.email" /></a>
            </li>
            <li>
              <a href={site.instagramUrl} target="_blank" rel="noopener" className="hover:text-[var(--ink)]">Instagram @{site.instagram}</a>
            </li>
          </ul>
        </div>
        <div className="lg:col-span-3">
          <p className="font-semibold">Opening hours</p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[var(--soft)]">
            {hours.map((h, i) => (
              <div key={h.d} className="contents">
                <dt>{h.d.slice(0, 3)}</dt>
                <dd><EditText path={`hours.${i}.h`} /></dd>
              </div>
            ))}
          </dl>
        </div>
        <nav className="lg:col-span-2" aria-label="Footer">
          <p className="font-semibold">Pages</p>
          <ul className="mt-3 grid gap-2 text-[var(--soft)]">
            {pages.map((p) => (
              <li key={p.id}>
                <a href={p.href} className="hover:text-[var(--ink)]">{p.label}</a>
              </li>
            ))}
          </ul>
          <p className="mt-6 font-semibold">
            <a href={LIVE ? "/conditions/" : "#/A/conditions"} className="hover:text-[var(--soft)]">Conditions</a>
          </p>
          <ul className="mt-3 grid gap-2 text-[var(--soft)]">
            {conditions.map((c) => (
              <li key={c.id}>
                <a href={LIVE ? `/conditions/${c.id}/` : `#/A/conditions/${c.id}`} className="hover:text-[var(--ink)]">{c.name}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="mx-auto max-w-[1240px] px-5 pb-10 text-sm text-[var(--soft)] md:px-8">
        {import.meta.env.VITE_LIVE ? `© ${new Date().getFullYear()} Core Chiro` : "Mock-up by Blueprint for Core Chiro. Not the live site."}
      </p>
    </footer>
  );
}
