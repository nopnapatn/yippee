"use client"

import type { CelebrateEffect } from "@/lib/celebrate-effects"
import { motion } from "motion/react"
import { useMemo } from "react"

const GLYPHS: Record<CelebrateEffect, string[]> = {
  burst: ["✦", "●", "▲", "■", "◆"],
  hearts: ["♥", "♡", "❤", "💕"],
  stars: ["★", "✦", "✧", "⋆"],
  fireworks: ["✸", "✺", "✹", "✷"],
  cannons: ["🎉", "✨", "🥳", "🎊"],
}

const COLORS = ["#6C63FF", "#FF8FAB", "#F4B942", "#5B8DEF", "#3CB371"]

type Particle = {
  id: string
  glyph: string
  color: string
  x: number
  y: number
  dx: number
  dy: number
  rotate: number
  delay: number
  size: number
}

function buildParticles(effect: CelebrateEffect, seed: number): Particle[] {
  const glyphs = GLYPHS[effect]
  const count = effect === "hearts" ? 10 : 12

  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 + seed * 0.17
    const distance = 46 + ((seed + index * 13) % 28)
    const drift = effect === "hearts" ? ((index % 5) - 2) * 16 : Math.cos(angle) * distance
    const rise =
      effect === "hearts"
        ? -58 - (index % 4) * 10
        : effect === "cannons"
          ? -28 - (index % 3) * 12
          : Math.sin(angle) * distance

    return {
      id: `${effect}-${seed}-${index}`,
      glyph: glyphs[index % glyphs.length] ?? "✦",
      color: COLORS[(seed + index) % COLORS.length] ?? "#6C63FF",
      x: effect === "cannons" ? (index % 2 === 0 ? 8 : 92) : 50,
      y: effect === "hearts" ? 72 : 48,
      dx: drift,
      dy: rise,
      rotate: ((seed + index * 24) % 50) - 25,
      delay: index * 0.025,
      size: effect === "cannons" ? 16 : 14 + (index % 3) * 2,
    }
  })
}

export function CelebrateBurst({
  effect,
  seed,
}: {
  effect: CelebrateEffect
  seed: number
}) {
  const particles = useMemo(() => buildParticles(effect, seed), [effect, seed])

  return (
    <div
      aria-hidden="true"
      data-celebrate-effect={effect}
      className="pointer-events-none absolute inset-0 z-10 overflow-visible"
    >
      {effect === "fireworks" ? (
        <motion.span
          className="absolute top-1/2 left-1/2 size-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary/50"
          initial={{ opacity: 0.8, scale: 0.2 }}
          animate={{ opacity: 0, scale: 2.4 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      ) : null}
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          className="absolute leading-none"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            color: particle.color,
            fontSize: particle.size,
          }}
          initial={{ opacity: 0, x: 0, y: 0, scale: 0.4, rotate: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: particle.dx,
            y: particle.dy,
            scale: [0.4, 1.2, 0.85],
            rotate: particle.rotate,
          }}
          transition={{ duration: 0.95, delay: particle.delay, ease: "easeOut" }}
        >
          {particle.glyph}
        </motion.span>
      ))}
    </div>
  )
}
