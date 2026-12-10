"use client"

import { CelebrateBurst } from "@/components/kudos/celebrate-burst"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import {
  CATEGORY_LABELS,
  type Employee,
  type Kudos,
} from "@/features/kudos/types"
import { celebrateKudosRequest } from "@/lib/api-client"
import {
  cardCelebrationMotion,
  iconCelebrationMotion,
  originFromElement,
  pickCelebrateEffect,
  playCelebrateEffect,
  type CelebrateEffect,
} from "@/lib/celebrate-effects"
import {
  cardToneForId,
  findEmployee,
  formatKudosDate,
  initialsForName,
} from "@/lib/kudos-ui"
import { cn } from "cn"
import {
  HeartIcon,
  PartyPopperIcon,
  SparklesIcon,
  StarIcon,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { useEffect, useRef, useState, type MouseEvent } from "react"
import { toast } from "sonner"

type KudosCardProps = {
  kudos: Kudos
  employees: Employee[]
  index: number
  onReacted: (kudos: Kudos) => void
}

function CelebrateIcon({
  effect,
  active,
}: {
  effect: CelebrateEffect | null
  active: boolean
}) {
  if (!active || !effect) {
    return <SparklesIcon data-icon="inline-start" />
  }

  switch (effect) {
    case "burst":
      return (
        <SparklesIcon
          data-icon="inline-start"
          className="fill-primary text-primary"
        />
      )
    case "hearts":
      return (
        <HeartIcon
          data-icon="inline-start"
          className="fill-primary text-primary"
        />
      )
    case "stars":
      return (
        <StarIcon
          data-icon="inline-start"
          className="fill-primary text-primary"
        />
      )
    case "fireworks":
    case "cannons":
      return (
        <PartyPopperIcon
          data-icon="inline-start"
          className="text-primary"
        />
      )
    default: {
      const exhaustive: never = effect
      return exhaustive
    }
  }
}

export function KudosCard({
  kudos,
  employees,
  index,
  onReacted,
}: KudosCardProps) {
  const reduceMotion = useReducedMotion()
  const [pending, setPending] = useState(false)
  const [celebration, setCelebration] = useState<{
    effect: CelebrateEffect
    seed: number
  } | null>(null)
  const lastEffect = useRef<CelebrateEffect | null>(null)
  const clearTimer = useRef<number | null>(null)
  const sender = findEmployee(employees, kudos.fromName)
  const recipient = findEmployee(employees, kudos.toName)

  useEffect(() => {
    return () => {
      if (clearTimer.current !== null) {
        window.clearTimeout(clearTimer.current)
      }
    }
  }, [])

  async function handleCelebrate(event: MouseEvent<HTMLButtonElement>) {
    if (pending) {
      return
    }

    const previous = kudos
    const effect = pickCelebrateEffect(lastEffect.current)
    lastEffect.current = effect
    setPending(true)
    setCelebration({ effect, seed: Date.now() })
    playCelebrateEffect(effect, originFromElement(event.currentTarget))
    onReacted({ ...kudos, reactions: kudos.reactions + 1 })

    if (clearTimer.current !== null) {
      window.clearTimeout(clearTimer.current)
    }
    clearTimer.current = window.setTimeout(() => {
      setCelebration(null)
      clearTimer.current = null
    }, 1200)

    try {
      const updated = await celebrateKudosRequest(kudos.id)
      onReacted(updated)
    } catch (error) {
      onReacted(previous)
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not celebrate this Kudos",
      )
    } finally {
      setPending(false)
    }
  }

  const celebrating = Boolean(celebration) && !reduceMotion

  return (
    <motion.div
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
      transition={{
        duration: 0.35,
        delay: reduceMotion ? 0 : Math.min(index * 0.04, 0.24),
      }}
    >
      <motion.div
        className="h-full"
        animate={
          celebrating && celebration
            ? cardCelebrationMotion(celebration.effect)
            : { scale: 1, rotate: 0, x: 0, y: 0 }
        }
        transition={{ duration: 0.55, ease: "easeOut" }}
      >
        <Card
          className={cn(
            "relative h-full overflow-visible rounded-3xl border-0 shadow-none ring-0",
            cardToneForId(kudos.id),
          )}
        >
          {celebrating && celebration ? (
            <CelebrateBurst
              key={celebration.seed}
              effect={celebration.effect}
              seed={celebration.seed}
            />
          ) : null}
          <CardHeader className="gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Avatar size="sm">
                  {sender?.avatar ? (
                    <AvatarImage
                      src={sender.avatar}
                      alt=""
                    />
                  ) : null}
                  <AvatarFallback className="bg-white/70 text-foreground">
                    {initialsForName(kudos.fromName)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {kudos.fromName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    appreciated {kudos.toName}
                  </p>
                </div>
              </div>
              <Badge
                variant="secondary"
                className="bg-white/70 text-foreground"
              >
                {CATEGORY_LABELS[kudos.category]}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-4">
            <p className="font-heading text-lg leading-7 text-foreground">
              “{kudos.message}”
            </p>
            <div className="mt-auto flex items-center gap-2 text-sm text-muted-foreground">
              <Avatar size="sm">
                {recipient?.avatar ? (
                  <AvatarImage
                    src={recipient.avatar}
                    alt=""
                  />
                ) : null}
                <AvatarFallback className="bg-white/70 text-foreground">
                  {initialsForName(kudos.toName)}
                </AvatarFallback>
              </Avatar>
              <span>For {kudos.toName}</span>
            </div>
          </CardContent>
          <CardFooter className="justify-between border-0 bg-transparent">
            <time
              className="text-xs text-muted-foreground"
              dateTime={kudos.createdAt}
            >
              {formatKudosDate(kudos.createdAt)}
            </time>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="rounded-full bg-white/60 hover:bg-white"
              disabled={pending}
              onClick={handleCelebrate}
              aria-label={`Celebrate kudos from ${kudos.fromName}`}
            >
              <motion.span
                className="inline-flex"
                animate={
                  celebrating && celebration
                    ? iconCelebrationMotion(celebration.effect)
                    : { scale: 1, rotate: 0, x: 0, y: 0 }
                }
                transition={{ duration: 0.45 }}
              >
                <CelebrateIcon
                  effect={celebration?.effect ?? null}
                  active={Boolean(celebration)}
                />
              </motion.span>
              Celebrate
              <span className="tabular-nums">{kudos.reactions}</span>
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </motion.div>
  )
}
