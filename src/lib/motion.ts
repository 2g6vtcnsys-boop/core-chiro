// Reusable Motion presets — the craft defaults from references/motion-craft.md.
// Import these instead of hand-typing eases; keeps motion expressive + consistent.
import type { Transition, Variants } from "motion/react";

// Springs are the default for anything that enters, moves, or responds.
export const spring: Record<string, Transition> = {
  snappy: { type: "spring", stiffness: 500, damping: 32 },
  weighty: { type: "spring", stiffness: 260, damping: 30, mass: 1.2 },
  playful: { type: "spring", stiffness: 480, damping: 20 },
  calm: { type: "spring", stiffness: 220, damping: 40 },
};

// Expressive curves for duration-based tweens (in ≠ out — never linear/default).
export const ease = {
  out: [0.16, 1, 0.3, 1] as const, // expo-out: premium, soft landing
  in: [0.7, 0, 0.84, 0] as const,
  back: [0.34, 1.56, 0.64, 1] as const, // slight overshoot for emphasis
};

// A confident reveal for items inside a staggered container.
export const reveal: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: spring.weighty },
};

// Container that choreographs its children's arrival.
export const stagger = (children = 0.06, delay = 0.1): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: children, delayChildren: delay } },
});
