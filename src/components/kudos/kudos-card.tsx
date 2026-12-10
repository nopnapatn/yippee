"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import {
  CATEGORY_LABELS,
  type Employee,
  type Kudos
} from "@/features/kudos/types"
import { celebrateKudosRequest } from "@/lib/api-client"
import {
  cardToneForId,
  findEmployee,
  formatKudosDate,
  initialsForName
} from "@/lib/kudos-ui"
import { cn } from "cn"
import { HeartIcon, SparklesIcon } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { useState } from "react"
import { toast } from "sonner"

type KudosCardProps = {
  kudos: Kudos
  employees: Employee[]
  index: number
  onReacted: (kudos: Kudos) => void
}

export function KudosCard({
  kudos,
  employees,
  index,
  onReacted
}: KudosCardProps) {
  const reduceMotion = useReducedMotion()
  const [pending, setPending] = useState(false)
  const [pop, setPop] = useState(false)
  const sender = findEmployee(employees, kudos.fromName)
  const recipient = findEmployee(employees, kudos.toName)

  async function handleCelebrate() {
    if (pending) {
      return
    }

    const previous = kudos
    setPending(true)
    setPop(true)
    onReacted({ ...kudos, reactions: kudos.reactions + 1 })

    try {
      const updated = await celebrateKudosRequest(kudos.id)
      onReacted(updated)
    } catch (error) {
      onReacted(previous)
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not celebrate this Kudos"
      )
    } finally {
      setPending(false)
      window.setTimeout(() => setPop(false), 450)
    }
  }

  return (
    <motion.div
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
      transition={{
        duration: 0.35,
        delay: reduceMotion ? 0 : Math.min(index * 0.04, 0.24)
      }}
    >
      <Card
        className={cn(
          "h-full rounded-3xl border-0 shadow-none ring-0",
          cardToneForId(kudos.id)
        )}
      >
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
                pop && !reduceMotion
                  ? { scale: [1, 1.45, 1], rotate: [0, -12, 8, 0] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.4 }}
            >
              {pop ? (
                <HeartIcon
                  data-icon="inline-start"
                  className="fill-primary text-primary"
                />
              ) : (
                <SparklesIcon data-icon="inline-start" />
              )}
            </motion.span>
            Celebrate
            <span className="tabular-nums">{kudos.reactions}</span>
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  )
}
