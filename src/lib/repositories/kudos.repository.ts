import "server-only";

import { KUDOS_SHEET } from "@/data/employees";
import { kudosCategorySchema } from "@/features/kudos/schemas";
import type { CreateKudosInput, Kudos } from "@/features/kudos/types";
import { AppError } from "@/lib/errors";
import { ensureSpreadsheetReady } from "@/lib/google/setup";
import {
  appendSheetValues,
  cellValue,
  readSheetValues,
  sheetRange,
  updateSheetValues,
} from "@/lib/google/sheets";

type KudosRow = {
  rowNumber: number;
  kudos: Kudos;
};

function isHeaderRow(row: unknown[]): boolean {
  return cellValue(row[0]).toLowerCase() === "id";
}

function parseReactions(value: unknown): number {
  const parsed = Number.parseInt(cellValue(value) || "0", 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function parseKudos(row: unknown[]): Kudos | null {
  const id = cellValue(row[0]);
  const fromName = cellValue(row[1]);
  const toName = cellValue(row[2]);
  const message = cellValue(row[3]);
  const categoryResult = kudosCategorySchema.safeParse(cellValue(row[4]));
  const createdAt = cellValue(row[6]);

  if (!id || !fromName || !toName || !message || !categoryResult.success) {
    return null;
  }

  return {
    id,
    fromName,
    toName,
    message,
    category: categoryResult.data,
    reactions: parseReactions(row[5]),
    createdAt: createdAt || new Date(0).toISOString(),
  };
}

async function readKudosRows(): Promise<KudosRow[]> {
  await ensureSpreadsheetReady();
  const rows = await readSheetValues(sheetRange(KUDOS_SHEET, "A:G"));

  return rows.flatMap((row, index) => {
    if (index === 0 && isHeaderRow(row)) {
      return [];
    }

    const kudos = parseKudos(row);
    if (!kudos) {
      return [];
    }

    return [{ rowNumber: index + 1, kudos }];
  });
}

export async function listKudos(): Promise<Kudos[]> {
  const rows = await readKudosRows();
  return rows
    .map((row) => row.kudos)
    .sort(
      (left, right) =>
        new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
    );
}

export async function appendKudos(input: CreateKudosInput): Promise<Kudos> {
  const kudos: Kudos = {
    id: crypto.randomUUID(),
    fromName: input.fromName,
    toName: input.toName,
    message: input.message,
    category: input.category,
    reactions: 0,
    createdAt: new Date().toISOString(),
  };

  await ensureSpreadsheetReady();
  await appendSheetValues(sheetRange(KUDOS_SHEET, "A:G"), [
    [
      kudos.id,
      kudos.fromName,
      kudos.toName,
      kudos.message,
      kudos.category,
      kudos.reactions,
      kudos.createdAt,
    ],
  ]);

  return kudos;
}

export async function incrementKudosReaction(id: string): Promise<Kudos> {
  const rows = await readKudosRows();
  const match = rows.find((row) => row.kudos.id === id);

  if (!match) {
    throw new AppError("NOT_FOUND", "Kudos not found", 404);
  }

  const nextReactions = match.kudos.reactions + 1;
  await updateSheetValues(sheetRange(KUDOS_SHEET, `F${match.rowNumber}`), [
    [nextReactions],
  ]);

  return { ...match.kudos, reactions: nextReactions };
}
