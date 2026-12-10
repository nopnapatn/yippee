"use client"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import type { Employee } from "@/features/kudos/types"
import { SparklesIcon } from "lucide-react"

type SiteHeaderProps = {
  employees: Employee[]
  identity: string
  onIdentityChange: (name: string) => void
  onGiveKudos: () => void
}

const appName = process.env.NEXT_PUBLIC_APP_NAME?.trim() || "Kudos Board"
const companyName =
  process.env.NEXT_PUBLIC_COMPANY_NAME?.trim() || "Your Company"

export function SiteHeader({
  employees,
  identity,
  onIdentityChange,
  onGiveKudos
}: SiteHeaderProps) {
  return (
    <header className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <SparklesIcon />
          </div>
          <div>
            <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">
              {companyName}
            </p>
            <h1 className="font-heading text-3xl tracking-tight sm:text-4xl">
              {appName}
            </h1>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Select
            value={identity || null}
            onValueChange={(value) =>
              onIdentityChange(typeof value === "string" ? value : "")
            }
          >
            <SelectTrigger className="h-10 min-w-52 rounded-full bg-white px-4">
              <SelectValue placeholder="Choose a demo identity" />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectGroup>
                {employees.map((employee) => (
                  <SelectItem
                    key={employee.id}
                    value={employee.name}
                  >
                    {employee.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button
            type="button"
            size="lg"
            className="h-10 rounded-full px-5"
            onClick={onGiveKudos}
          >
            <SparklesIcon data-icon="inline-start" />
            Give Kudos
          </Button>
        </div>
      </div>
      <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
        Make appreciation visible.
      </p>
      <div className="rounded-2xl bg-kudos-purple px-4 py-3 text-sm text-foreground">
        Selected names are demo identities for this internal board, not
        authenticated users.
        {identity ? ` You are currently browsing as ${identity}.` : ""}
      </div>
    </header>
  )
}
