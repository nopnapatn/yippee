"use client"

import { KudosCard } from "@/components/kudos/kudos-card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { CategoryFilter, Employee, Kudos } from "@/features/kudos/types"
import { CATEGORY_FILTERS } from "@/lib/kudos-ui"
import { PartyPopperIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

type KudosWallProps = {
  kudos: Kudos[]
  employees: Employee[]
  loading: boolean
  error: string | null
  filter: CategoryFilter
  onFilterChange: (filter: CategoryFilter) => void
  onRetry: () => void
  onReacted: (kudos: Kudos) => void
}

export function KudosWall({
  kudos,
  employees,
  loading,
  error,
  filter,
  onFilterChange,
  onRetry,
  onReacted
}: KudosWallProps) {
  const reduceMotion = useReducedMotion()
  const visible =
    filter === "all" ? kudos : kudos.filter((item) => item.category === filter)

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl tracking-tight">The wall</h2>
          <p className="text-sm text-muted-foreground">
            Newest appreciation first, from everyone.
          </p>
        </div>
        <ToggleGroup
          value={[filter]}
          onValueChange={(next) => {
            const selected = next[0]
            if (
              selected === "all" ||
              selected === "helping_hand" ||
              selected === "teamwork" ||
              selected === "ownership" ||
              selected === "innovation" ||
              selected === "above_beyond"
            ) {
              onFilterChange(selected)
            }
          }}
          className="flex max-w-full flex-wrap justify-start"
          spacing={1}
        >
          {CATEGORY_FILTERS.map((item) => (
            <ToggleGroupItem
              key={item.value}
              value={item.value}
              className="rounded-full px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {item.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-56 rounded-3xl"
            />
          ))}
        </div>
      ) : null}

      {!loading && error ? (
        <Alert
          variant="destructive"
          className="rounded-2xl bg-white"
        >
          <AlertTitle>Could not load the wall</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>{error}</span>
            <Button
              type="button"
              variant="outline"
              onClick={onRetry}
            >
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      {!loading && !error && visible.length === 0 ? (
        <Empty className="rounded-3xl bg-white/70 py-16">
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="bg-kudos-purple"
            >
              <PartyPopperIcon />
            </EmptyMedia>
            <EmptyTitle>No Kudos here yet</EmptyTitle>
            <EmptyDescription>
              {filter === "all"
                ? "Be the first to make appreciation visible."
                : "No messages match this category yet."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : null}

      {!loading && !error && visible.length > 0 ? (
        <motion.div
          layout={!reduceMotion}
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {visible.map((item, index) => (
              <KudosCard
                key={item.id}
                kudos={item}
                employees={employees}
                index={index}
                onReacted={onReacted}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : null}
    </section>
  )
}
