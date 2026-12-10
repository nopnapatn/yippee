import "server-only";

import { EMPLOYEE_SHEET } from "@/data/employees";
import type { Employee } from "@/features/kudos/types";
import { ensureSpreadsheetReady } from "@/lib/google/setup";
import { cellValue, readSheetValues, sheetRange } from "@/lib/google/sheets";

function isHeaderRow(row: unknown[]): boolean {
  return cellValue(row[0]).toLowerCase() === "id";
}

function parseEmployee(row: unknown[]): Employee | null {
  const id = cellValue(row[0]);
  const name = cellValue(row[1]);

  if (!id || !name) {
    return null;
  }

  return {
    id,
    name,
    department: cellValue(row[2]),
    avatar: cellValue(row[3]),
  };
}

export async function listEmployees(): Promise<Employee[]> {
  await ensureSpreadsheetReady();
  const rows = await readSheetValues(sheetRange(EMPLOYEE_SHEET, "A:D"));
  const dataRows = rows.length > 0 && isHeaderRow(rows[0] ?? []) ? rows.slice(1) : rows;

  return dataRows
    .map((row) => parseEmployee(row))
    .filter((employee): employee is Employee => employee !== null);
}

export async function findEmployeeByName(name: string): Promise<Employee | null> {
  const employees = await listEmployees();
  const needle = name.trim();
  return employees.find((employee) => employee.name === needle) ?? null;
}
