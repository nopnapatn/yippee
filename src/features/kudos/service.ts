import "server-only";

import { createKudosSchema, kudosIdSchema } from "@/features/kudos/schemas";
import type { CreateKudosInput, Employee, Kudos } from "@/features/kudos/types";
import { notifyNewKudos } from "@/lib/google/chat";
import { AppError } from "@/lib/errors";
import {
  findEmployeeByName,
  listEmployees,
} from "@/lib/repositories/employees.repository";
import {
  appendKudos,
  incrementKudosReaction,
  listKudos,
} from "@/lib/repositories/kudos.repository";

export async function getEmployees(): Promise<Employee[]> {
  return listEmployees();
}

export async function getKudos(): Promise<Kudos[]> {
  return listKudos();
}

export async function createKudos(payload: unknown): Promise<Kudos> {
  const input: CreateKudosInput = createKudosSchema.parse(payload);

  const [sender, recipient] = await Promise.all([
    findEmployeeByName(input.fromName),
    findEmployeeByName(input.toName),
  ]);

  if (!sender) {
    throw new AppError("VALIDATION_ERROR", "Sender must be an employee", 400);
  }

  if (!recipient) {
    throw new AppError("VALIDATION_ERROR", "Recipient must be an employee", 400);
  }

  if (sender.id === recipient.id || sender.name === recipient.name) {
    throw new AppError(
      "VALIDATION_ERROR",
      "You cannot send Kudos to yourself",
      400,
    );
  }

  const kudos = await appendKudos({
    fromName: sender.name,
    toName: recipient.name,
    message: input.message,
    category: input.category,
  });

  try {
    await notifyNewKudos(kudos);
  } catch {
    console.error("Google Chat notification failed");
  }

  return kudos;
}

export async function celebrateKudos(id: string): Promise<Kudos> {
  const kudosId = kudosIdSchema.parse(id);
  return incrementKudosReaction(kudosId);
}
