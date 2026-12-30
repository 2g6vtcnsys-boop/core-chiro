import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { img, site } from "./content";

/* Placeholder: anything we don't have from Ka Kin yet. Visible on purpose,
   so nothing on the page is mistaken for an invented fact. */
export function Ph({
  children,
  inline,
  className = "",
  style,
}: {
  children: ReactNode;
  inline?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  if (inline)
    return (
      <span className={`ph-inline ${className}`} style={style}>
        {children}: Ka Kin to supply
      </span>
    );
  return (
    <div className={`ph ${className}`} style={style}>
      <span>Ka Kin to supply</span>
      <strong>{children}</strong>
    </div>
  );
}

/* His own logo, split into emblem + wordmark and drawn as a mask so each
   direction can colour it. */
export function Logo({ word = true, className = "", h = 44 }: { word?: boolean; className?: string; h?: number }) {
  const mask = (src: string): CSSProperties => ({
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    backgroundColor: "currentColor",
  });
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} aria-label={site.name} role="img">
      <span style={{ ...mask(img.emblem), width: h * 0.894, height: h }} />
      {word && <span style={{ ...mask(img.wordmark), width: h * 2.1, height: h * 0.31 }} />}
    </span>
  );
}

export function useHashRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, "").split("/")[0].toUpperCase();
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

// The page inside a direction: "#/A/new-patients" gives "new-patients", "#/A" gives "".
export function useHashPage() {
  const read = () =>
    typeof window === "undefined" ? "" : window.location.hash.replace(/^#\/?/, "").split("/").slice(1).join("/").toLowerCase();
  const [page, setPage] = useState(read);
  useEffect(() => {
    const on = () => setPage(read());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return page;
}
