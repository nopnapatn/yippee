"use client"

import { KudosDialog } from "@/components/kudos/kudos-dialog"
import { KudosWall } from "@/components/kudos/kudos-wall"
import { SiteHeader } from "@/components/layout/site-header"
import type { CategoryFilter, Employee, Kudos } from "@/features/kudos/types"
import { fetchEmployees, fetchKudos } from "@/lib/api-client"
import confetti from "canvas-confetti"
import { motion, useReducedMotion } from "motion/react"
import { useCallback, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

const IDENTITY_KEY = "kudos-board-demo-identity"

function fireConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return
  }

  confetti({
    particleCount: 110,
    spread: 78,
    origin: { y: 0.7 },
    colors: ["#6C63FF", "#FFF1C7", "#FFE1E8", "#DFEAFF", "#DDF5E5", "#EAE3FF"]
  })
}

export function KudosBoard() {
  const reduceMotion = useReducedMotion()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [kudos, setKudos] = useState<Kudos[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [identity, setIdentity] = useState("")
  const [filter, setFilter] = useState<CategoryFilter>("all")
  const [dialogOpen, setDialogOpen] = useState(false)

  const applyBoardData = useCallback(
    (nextEmployees: Employee[], nextKudos: Kudos[]) => {
      setEmployees(nextEmployees)
      setKudos(nextKudos)
      const stored = window.localStorage.getItem(IDENTITY_KEY) ?? ""
      const stillExists = nextEmployees.some(
        (employee) => employee.name === stored
      )
      setIdentity(stillExists ? stored : (nextEmployees[0]?.name ?? ""))
    },
    []
  )

  const loadBoard = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const [nextEmployees, nextKudos] = await Promise.all([
        fetchEmployees(),
        fetchKudos()
      ])
      applyBoardData(nextEmployees, nextKudos)
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load Kudos Board"
      )
    } finally {
      setLoading(false)
    }
  }, [applyBoardData])

  useEffect(() => {
    let cancelled = false

    async function loadInitialBoard() {
      try {
        const [nextEmployees, nextKudos] = await Promise.all([
          fetchEmployees(),
          fetchKudos()
        ])
        if (!cancelled) {
          applyBoardData(nextEmployees, nextKudos)
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load Kudos Board"
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadInitialBoard()

    return () => {
      cancelled = true
    }
  }, [applyBoardData])

  const refreshKudos = useCallback(async () => {
    const nextKudos = await fetchKudos()
    setKudos(nextKudos)
  }, [])

  const employeeNames = useMemo(
    () => new Set(employees.map((employee) => employee.name)),
    [employees]
  )

  function handleIdentityChange(name: string) {
    setIdentity(name)
    if (name) {
      window.localStorage.setItem(IDENTITY_KEY, name)
    }
  }

  function handleReacted(updated: Kudos) {
    setKudos((current) =>
      current.map((item) => (item.id === updated.id ? updated : item))
    )
  }

  async function handleCreated() {
    toast.success("Kudos sent. Appreciation is on the wall.")
    fireConfetti()
    try {
      await refreshKudos()
    } catch {
      toast.error("Kudos was saved, but the wall could not refresh.")
    }
  }

  return (
    <div className="relative isolate min-h-full overflow-hidden">
      <div className="kudos-blob top-[-80px] left-[-40px] size-64 bg-kudos-yellow" />
      <div className="kudos-blob top-24 right-[-60px] size-72 bg-kudos-pink" />
      <div className="kudos-blob bottom-10 left-1/3 size-56 bg-kudos-blue" />
      <motion.main
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45 }}
        className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-12"
      >
        <SiteHeader
          employees={employees}
          identity={employeeNames.has(identity) ? identity : ""}
          onIdentityChange={handleIdentityChange}
          onGiveKudos={() => setDialogOpen(true)}
        />
        <KudosWall
          kudos={kudos}
          employees={employees}
          loading={loading}
          error={error}
          filter={filter}
          onFilterChange={setFilter}
          onRetry={() => void loadBoard()}
          onReacted={handleReacted}
        />
        <KudosDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          employees={employees}
          defaultFromName={identity}
          onCreated={() => void handleCreated()}
        />
      </motion.main>
    </div>
  )
}
