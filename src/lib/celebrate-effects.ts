import confetti from "canvas-confetti"

export const CELEBRATE_EFFECTS = [
  "burst",
  "hearts",
  "stars",
  "fireworks",
  "cannons",
] as const

export type CelebrateEffect = (typeof CELEBRATE_EFFECTS)[number]

const COLORS = [
  "#6C63FF",
  "#FF8FAB",
  "#FFD166",
  "#7BDFF2",
  "#80ED99",
  "#C77DFF",
  "#FFF1C7",
]

export function pickCelebrateEffect(
  previous?: CelebrateEffect | null,
): CelebrateEffect {
  const options = previous
    ? CELEBRATE_EFFECTS.filter((effect) => effect !== previous)
    : [...CELEBRATE_EFFECTS]
  const index = Math.floor(Math.random() * options.length)
  return options[index] ?? CELEBRATE_EFFECTS[0]
}

export function originFromElement(element: HTMLElement | null): {
  x: number
  y: number
} {
  if (!element || typeof window === "undefined") {
    return { x: 0.5, y: 0.7 }
  }

  const rect = element.getBoundingClientRect()
  return {
    x: (rect.left + rect.width / 2) / window.innerWidth,
    y: (rect.top + rect.height / 2) / window.innerHeight,
  }
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function playCelebrateEffect(
  effect: CelebrateEffect,
  origin: { x: number; y: number },
) {
  if (prefersReducedMotion()) {
    return
  }

  switch (effect) {
    case "burst":
      void confetti({
        particleCount: 78,
        spread: 72,
        startVelocity: 32,
        origin,
        colors: COLORS,
        disableForReducedMotion: true,
      })
      return
    case "hearts":
      void confetti({
        particleCount: 26,
        spread: 58,
        startVelocity: 26,
        gravity: 0.7,
        origin,
        shapes: [
          confetti.shapeFromText({ text: "❤️", scalar: 2.2 }),
          confetti.shapeFromText({ text: "💖", scalar: 2 }),
        ],
        scalar: 2.1,
        disableForReducedMotion: true,
      })
      return
    case "stars":
      void confetti({
        particleCount: 54,
        spread: 360,
        startVelocity: 24,
        origin,
        shapes: ["star"],
        colors: ["#6C63FF", "#FFD166", "#FF8FAB", "#FFF1C7"],
        scalar: 1.15,
        disableForReducedMotion: true,
      })
      return
    case "fireworks": {
      const shots = [0, 160, 320]
      for (const delay of shots) {
        window.setTimeout(() => {
          void confetti({
            particleCount: 34,
            spread: 360,
            startVelocity: 26,
            origin: {
              x: Math.min(0.9, Math.max(0.1, origin.x + (Math.random() - 0.5) * 0.22)),
              y: Math.min(0.82, Math.max(0.12, origin.y - 0.14)),
            },
            colors: COLORS,
            disableForReducedMotion: true,
          })
        }, delay)
      }
      return
    }
    case "cannons":
      void confetti({
        particleCount: 42,
        angle: 60,
        spread: 48,
        startVelocity: 42,
        origin: { x: 0, y: 0.78 },
        colors: COLORS,
        disableForReducedMotion: true,
      })
      void confetti({
        particleCount: 42,
        angle: 120,
        spread: 48,
        startVelocity: 42,
        origin: { x: 1, y: 0.78 },
        colors: COLORS,
        disableForReducedMotion: true,
      })
      return
    default: {
      const exhaustive: never = effect
      return exhaustive
    }
  }
}

export function cardCelebrationMotion(effect: CelebrateEffect) {
  switch (effect) {
    case "burst":
      return { scale: [1, 1.045, 0.985, 1], rotate: [0, -1.6, 1.2, 0] }
    case "hearts":
      return { y: [0, -12, 0], scale: [1, 1.03, 1] }
    case "stars":
      return { rotate: [0, 2.2, -2.2, 0], scale: [1, 1.05, 1] }
    case "fireworks":
      return { scale: [1, 1.06, 0.99, 1], y: [0, -8, 0] }
    case "cannons":
      return { x: [0, -8, 8, -4, 0], rotate: [0, -2, 2, 0] }
    default: {
      const exhaustive: never = effect
      return exhaustive
    }
  }
}

export function iconCelebrationMotion(effect: CelebrateEffect) {
  switch (effect) {
    case "burst":
      return { scale: [1, 1.5, 1], rotate: [0, -14, 10, 0] }
    case "hearts":
      return { scale: [1, 1.55, 1], y: [0, -6, 0] }
    case "stars":
      return { scale: [1, 1.4, 1], rotate: [0, 180, 360] }
    case "fireworks":
      return { scale: [1, 1.6, 0.9, 1], rotate: [0, -20, 16, 0] }
    case "cannons":
      return { scale: [1, 1.35, 1], x: [0, -4, 4, 0] }
    default: {
      const exhaustive: never = effect
      return exhaustive
    }
  }
}
