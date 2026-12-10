import { AppError } from "@/lib/errors";

export type GoogleSheetsConfig = {
  spreadsheetId: string;
  clientEmail: string;
  privateKey: string;
};

export function parseGooglePrivateKey(raw: string): string {
  let key = raw.trim();

  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1);
  }

  return key.replace(/\\n/g, "\n");
}

export function getGoogleSheetsConfig(): GoogleSheetsConfig {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const privateKeyRaw = process.env.GOOGLE_PRIVATE_KEY;

  if (!spreadsheetId || !clientEmail || !privateKeyRaw?.trim()) {
    throw new AppError(
      "CONFIG_ERROR",
      "Google Sheets is not configured. Set GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, and GOOGLE_PRIVATE_KEY.",
      503,
    );
  }

  const privateKey = parseGooglePrivateKey(privateKeyRaw);

  if (!privateKey.includes("BEGIN") || !privateKey.includes("PRIVATE KEY")) {
    throw new AppError(
      "CONFIG_ERROR",
      "GOOGLE_PRIVATE_KEY is invalid.",
      503,
    );
  }

  return { spreadsheetId, clientEmail, privateKey };
}

export function getGoogleChatWebhookUrl(): string | null {
  const url = process.env.GOOGLE_CHAT_WEBHOOK_URL?.trim();
  return url ? url : null;
}

export function getPublicAppName(): string {
  return process.env.NEXT_PUBLIC_APP_NAME?.trim() || "Kudos Board";
}

export function getPublicCompanyName(): string {
  return process.env.NEXT_PUBLIC_COMPANY_NAME?.trim() || "Your Company";
}
