"use client"

import { KudosForm } from "@/components/kudos/kudos-form"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import type { Employee, Kudos } from "@/features/kudos/types"
import { motion, useReducedMotion } from "motion/react"

type KudosDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  employees: Employee[]
  defaultFromName: string
  onCreated: (kudos: Kudos) => void
}

export function KudosDialog({
  open,
  onOpenChange,
  employees,
  defaultFromName,
  onCreated
}: KudosDialogProps) {
  const reduceMotion = useReducedMotion()

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="max-w-lg rounded-3xl bg-[#fffdfb] p-5 sm:max-w-lg">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.22 }}
          className="flex flex-col gap-4"
        >
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl">
              Give Kudos
            </DialogTitle>
            <DialogDescription>
              Celebrate a colleague in public. Demo identities are selected
              names, not signed-in accounts.
            </DialogDescription>
          </DialogHeader>
          <KudosForm
            key={`${open}-${defaultFromName}`}
            employees={employees}
            defaultFromName={defaultFromName}
            onSuccess={(kudos) => {
              onCreated(kudos)
              onOpenChange(false)
            }}
          />
        </motion.div>
      </DialogContent>
    </Dialog>
  )
}
