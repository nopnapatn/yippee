import "server-only";

import { google, type sheets_v4 } from "googleapis";
import { getGoogleSheetsConfig } from "@/lib/config";
import { AppError } from "@/lib/errors";

let cachedClient: sheets_v4.Sheets | null = null;
let cachedKey = "";

export function getSheetsClient(): sheets_v4.Sheets {
  const config = getGoogleSheetsConfig();
  const cacheKey = `${config.clientEmail}:${config.spreadsheetId}`;

  if (cachedClient && cachedKey === cacheKey) {
    return cachedClient;
  }

  const auth = new google.auth.JWT({
    email: config.clientEmail,
    key: config.privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  cachedClient = google.sheets({ version: "v4", auth });
  cachedKey = cacheKey;
  return cachedClient;
}

export function getSpreadsheetId(): string {
  return getGoogleSheetsConfig().spreadsheetId;
}

export function cellValue(value: unknown): string {
  if (value == null) {
    return "";
  }
  return String(value).trim();
}

export function sheetRange(sheet: string, cells: string): string {
  return `'${sheet.replace(/'/g, "''")}'!${cells}`;
}

export function mapGoogleSheetsError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  const raw = error instanceof Error ? error.message : "Google Sheets request failed";
  const safe = raw
    .replace(/-----BEGIN[\s\S]*?PRIVATE KEY-----/g, "[redacted]")
    .replace(/private[_-]?key/gi, "[redacted]");

  console.error("Google Sheets error:", safe);
  return new AppError("SHEETS_ERROR", "Unable to read or write Google Sheets", 502);
}

export async function readSheetValues(range: string): Promise<unknown[][]> {
  try {
    const response = await getSheetsClient().spreadsheets.values.get({
      spreadsheetId: getSpreadsheetId(),
      range,
    });
    return (response.data.values ?? []) as unknown[][];
  } catch (error) {
    throw mapGoogleSheetsError(error);
  }
}

export async function appendSheetValues(
  range: string,
  values: Array<Array<string | number>>,
): Promise<void> {
  try {
    await getSheetsClient().spreadsheets.values.append({
      spreadsheetId: getSpreadsheetId(),
      range,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values },
    });
  } catch (error) {
    throw mapGoogleSheetsError(error);
  }
}

export async function updateSheetValues(
  range: string,
  values: Array<Array<string | number>>,
): Promise<void> {
  try {
    await getSheetsClient().spreadsheets.values.update({
      spreadsheetId: getSpreadsheetId(),
      range,
      valueInputOption: "RAW",
      requestBody: { values },
    });
  } catch (error) {
    throw mapGoogleSheetsError(error);
  }
}
