import { lazy, Suspense } from "react";
import { useHashRoute } from "./shared";

// Three directions for Douglas to choose between; the chosen one becomes the site.
const routes = {
  A: lazy(() => import("./directions/A")),
  B: lazy(() => import("./directions/B")),
  C: lazy(() => import("./directions/C")),
} as const;

const cards = [
  { id: "A", name: "Healthy Family", line: "Warm and founder-led. Pine and celadon, a book serif, his story first." },
  { id: "B", name: "Specific", line: "Precise and authoritative. Chalk, ink and one signal colour; a spine you can tap." },
  { id: "C", name: "Richmond Calm", line: "Local and family. Park greens and sky, a soft rounded sans, photos lead." },
];

function Index() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-16 font-sans">
      <p className="text-sm uppercase tracking-widest text-neutral-500">Core Chiro · mock-up directions</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Pick a direction</h1>
      <ul className="mt-10 grid gap-4">
        {cards.map((c) => (
          <li key={c.id}>
            <a href={`#/${c.id}`} className="block rounded-lg border border-neutral-200 p-5 hover:border-neutral-900">
              <span className="text-xl font-semibold">
                {c.id} · {c.name}
              </span>
              <span className="mt-1 block text-neutral-600">{c.line}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default function App() {
  const route = useHashRoute() as keyof typeof routes;
  const Page = routes[route];
  if (!Page) return <Index />;
  return (
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  );
}
