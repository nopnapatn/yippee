import "server-only";

import {
  EMPLOYEE_COLUMNS,
  EMPLOYEE_SHEET,
  KUDOS_COLUMNS,
  KUDOS_SHEET,
  SAMPLE_EMPLOYEES,
} from "@/data/employees";
import {
  cellValue,
  getSheetsClient,
  getSpreadsheetId,
  mapGoogleSheetsError,
  readSheetValues,
  sheetRange,
  updateSheetValues,
} from "@/lib/google/sheets";

let setupPromise: Promise<void> | null = null;

async function listSheetTitles(): Promise<string[]> {
  const response = await getSheetsClient().spreadsheets.get({
    spreadsheetId: getSpreadsheetId(),
    fields: "sheets.properties.title",
  });

  return (response.data.sheets ?? [])
    .map((sheet) => sheet.properties?.title)
    .filter((title): title is string => Boolean(title));
}

async function addSheetIfMissing(title: string, titles: string[]): Promise<void> {
  if (titles.includes(title)) {
    return;
  }

  try {
    await getSheetsClient().spreadsheets.batchUpdate({
      spreadsheetId: getSpreadsheetId(),
      requestBody: {
        requests: [{ addSheet: { properties: { title } } }],
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (!/already exists/i.test(message)) {
      throw error;
    }
  }
}

function hasEmployeeRecords(rows: unknown[][]): boolean {
  return rows.some((row, index) => {
    if (index === 0 && cellValue(row[0]).toLowerCase() === "id") {
      return false;
    }
    return Boolean(cellValue(row[0]) && cellValue(row[1]));
  });
}

async function setupSpreadsheet(): Promise<void> {
  const titles = await listSheetTitles();
  await addSheetIfMissing(KUDOS_SHEET, titles);
  await addSheetIfMissing(EMPLOYEE_SHEET, titles);

  const kudosRows = await readSheetValues(sheetRange(KUDOS_SHEET, "A:G"));
  if (kudosRows.length === 0) {
    await updateSheetValues(sheetRange(KUDOS_SHEET, "A1:G1"), [
      [...KUDOS_COLUMNS],
    ]);
  }

  const employeeRows = await readSheetValues(sheetRange(EMPLOYEE_SHEET, "A:D"));
  if (!hasEmployeeRecords(employeeRows)) {
    await updateSheetValues(sheetRange(EMPLOYEE_SHEET, "A1:D6"), [
      [...EMPLOYEE_COLUMNS],
      ...SAMPLE_EMPLOYEES.map((employee) => [
        employee.id,
        employee.name,
        employee.department,
        employee.avatar,
      ]),
    ]);
  }
}

export async function ensureSpreadsheetReady(): Promise<void> {
  if (!setupPromise) {
    setupPromise = setupSpreadsheet().catch((error: unknown) => {
      setupPromise = null;
      throw mapGoogleSheetsError(error);
    });
  }

  return setupPromise;
}
