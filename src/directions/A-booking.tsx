import { useEffect, useRef, useState } from "react";
import { EditText, useEdit } from "@blueprint/editor";
import { site } from "../content";

/* The booking panel. Every Book button on A's pages opens it (DirectionA
   catches clicks on links to site.book), so booking never leaves the page.
   Inside is his own Zoneee booking widget (he moved from PracticeHub in
   December 2026), embedded the way Zoneee's instructions say: a
   .robin-booking-widget div with his company alias, then their script. It
   loads on first open, so Zoneee's script (and Stripe's, if it asks for a
   payment) only arrive once someone actually wants to book. Without
   JavaScript the buttons are still plain links to his booking page. */

const ZONEEE = "https://book.zoneee.software/static/js/widget.js";
export const ZONEEE_ALIAS = "AADen3iE5IO7AjfVrM3hw";

/** Zoneee's script mounts every .robin-booking-widget it finds once, when it
    runs, so the div must already be on the page before this is called. On
    the live site every page is a fresh load, so it runs once per page. In
    the hash-routed mock-up a widget can appear after the script has run;
    when every widget on the page is still empty, run it again (running it
    with one already drawn would mount that one twice). */
let runs = 0;
export function loadZoneee() {
  const old = document.getElementById("zoneee-embed");
  if (old) {
    const widgets = [...document.querySelectorAll(".robin-booking-widget")];
    if (!widgets.length || widgets.some((w) => w.childElementCount > 0)) return;
    old.remove();
  }
  const s = document.createElement("script");
  s.id = "zoneee-embed";
  s.src = runs++ ? `${ZONEEE}?run=${runs}` : ZONEEE;
  document.body.appendChild(s);
}

/** His booking widget. React never renders children here, so it leaves
    alone whatever Zoneee draws inside. */
export function ZoneeeWidget() {
  return <div className="robin-booking-widget" {...{ "company-alias": ZONEEE_ALIAS }} />;
}

// After a wait, offer his booking page instead of leaving the panel stuck.
const STUCK_AFTER = 8000;

/** True once the form has had STUCK_AFTER to load and still shows next to nothing. */
export function useStuck(active: boolean) {
  const widget = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => {
      const text = widget.current?.innerText.trim() ?? "";
      if (text.length < 40) setStuck(true);
    }, STUCK_AFTER);
    return () => clearTimeout(t);
  }, [active]);
  return { widget, stuck };
}

/** What to do when the form won't load. On the live site his booking page is
    this same form, so it offers the phone and email; the mock-up links to
    the live booking page. */
export function BookingFallback() {
  const link = "underline decoration-[var(--accent)] decoration-2 underline-offset-4 font-semibold text-[var(--ink)]";
  return (
    <div role="status" className="rounded-[22px] bg-[var(--panel)] p-6">
      <p className="font-semibold">The booking form didn't load.</p>
      {import.meta.env.VITE_LIVE ? (
        <p className="mt-1 leading-relaxed text-[var(--soft)]">
          Call{" "}
          <a href={`tel:${site.tel}`} className={link}>
            <EditText path="basics.phone" />
          </a>{" "}
          or email{" "}
          <a href={`mailto:${site.email}`} className={link}>
            <EditText path="basics.email" />
          </a>{" "}
          to book, or try again in a moment.
        </p>
      ) : (
        <>
          <p className="mt-1 leading-relaxed text-[var(--soft)]">You can book on Ka Kin's booking page instead; it opens in a new tab.</p>
          {/* data-direct: DirectionA lets this one through instead of reopening the panel */}
          <a
            href={site.book}
            data-direct
            target="_blank"
            rel="noopener"
            className="mt-4 inline-flex h-12 items-center rounded-full bg-[var(--ink)] px-6 font-semibold text-[var(--paper)]"
          >
            Open the booking page
          </a>
        </>
      )}
    </div>
  );
}

export function BookingPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { widget, stuck } = useStuck(open);
  const price = useEdit<string>("fees.lead.0.price");
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      loadZoneee();
    }
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="booking"
      aria-labelledby="booking-title"
      onClose={onClose}
      // a click on the dialog itself (not its contents) is a click on the backdrop
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-6 py-5 md:px-8">
          <div>
            <h2 id="booking-title" className="display text-2xl font-medium">
              Book with Dr Ka Kin
            </h2>
            <p className="mt-1 text-[15px] leading-relaxed text-[var(--soft)]">
              New here? Book a <strong className="font-semibold text-[var(--ink)]">new patient consultation</strong>
              {`, ${price}.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--ink)]/25 text-xl hover:border-[var(--ink)]"
            aria-label="Close booking"
          >
            ×
          </button>
        </div>
        <div className="booking-body flex-1 overflow-y-auto px-6 py-6 md:px-8">
          {/* hide a wrapper we own, not the div Zoneee draws into */}
          <div ref={widget} hidden={stuck}>
            <ZoneeeWidget />
          </div>
          {stuck && <BookingFallback />}
        </div>
        <p className="border-t border-[var(--line)] px-6 py-4 text-sm text-[var(--soft)] md:px-8">
          Rather talk first? Call{" "}
          <a href={`tel:${site.tel}`} className="font-semibold text-[var(--ink)] underline decoration-[var(--accent)] decoration-2 underline-offset-4">
            <EditText path="basics.phone" />
          </a>
          .
        </p>
      </div>
    </dialog>
  );
}
