# Kudos Board

Internal company appreciation platform. Employees send public Kudos to colleagues. Tagline: **Make appreciation visible.**

Access to the site uses HTTP Basic Auth (`Authorization` header). Demo credentials are username `demo` and password `demo`. After that gate, people pick a name from the employee dropdown. Those names are demo identities, not signed-in users.

Google Sheets is the only persistent store. Concurrent writes are not guaranteed to be transaction-safe.

## Stack

- Next.js App Router, TypeScript, React, Tailwind CSS, shadcn/ui
- Motion and canvas-confetti
- Zod validation
- Google Sheets API (`googleapis`)
- Google Chat Incoming Webhook
- Vercel

## Environment variables

Copy `.env.example` to `.env.local` and fill in values. Never put private credentials in `NEXT_PUBLIC_*` variables.

| Variable                       | Purpose                                                      |
| ------------------------------ | ------------------------------------------------------------ |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | Target spreadsheet ID                                        |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Service account email                                        |
| `GOOGLE_PRIVATE_KEY`           | Service account private key, including escaped `\n` newlines |
| `GOOGLE_CHAT_WEBHOOK_URL`      | Google Chat Incoming Webhook URL (server-side only)          |
| `NEXT_PUBLIC_APP_NAME`         | App name shown in the UI                                     |
| `NEXT_PUBLIC_COMPANY_NAME`     | Company name shown in the UI                                 |
| `BASIC_AUTH_USER`              | Basic Auth username for the domain. Defaults to `demo`       |
| `BASIC_AUTH_PASSWORD`          | Basic Auth password for the domain. Defaults to `demo`       |

## Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Create a Google Spreadsheet

Create a spreadsheet with two worksheets named exactly `Kudos` and `Employees`. If those worksheets are missing or empty, the server creates the headers and writes the sample employees below on first read.

**Kudos** header row:

```
id | from_name | to_name | message | category | reactions | created_at
```

**Employees** header row:

```
id | name | department | avatar
```

Employee rows come from the Google Chat space members:

| id  | name | department | avatar |
| --- | ---- | ---------- | ------ |

Copy the spreadsheet ID from the URL: `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`.

### 3. Enable the Google Sheets API

In Google Cloud, create or select a project owned by the company Google account (for this internal app, `yaksociety.com`). Enable **Google Sheets API**.

### 4. Configure a Service Account

Create a service account with access only to the target spreadsheet. Create a JSON key and copy:

- `client_email` → `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `private_key` → `GOOGLE_PRIVATE_KEY`

The private key may be stored as a single line with `\n` sequences. The server converts those into real newlines.

### 5. Share the spreadsheet with the Service Account

Share the spreadsheet with the service account email as an Editor. Do not make the sheet public.

### 6. Configure a Google Chat Incoming Webhook

In the target Google Chat space, add an Incoming Webhook and copy the URL into `GOOGLE_CHAT_WEBHOOK_URL`. The webhook stays on the server. If notification delivery fails, the saved Kudos is kept.

### 7. Set environment variables

```bash
cp .env.example .env.local
```

Fill in the Google values and optional public names.

### 8. Run locally

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful checks:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

### 9. Deploy to Vercel

1. Import this repository into the Vercel account that should host the internal app.
2. Set the same environment variables for Production, Preview, and Development.
3. Deploy. The production build must succeed with `pnpm build`.
4. After deploy, open the domain and sign in with username `demo` and password `demo`. Confirm `/api/employees` and `/api/kudos` return `{ "success": true, "data": ... }` once Sheets credentials are present. Those API calls also require the Basic Auth header.

CLI option:

```bash
pnpm dlx vercel
pnpm dlx vercel --prod
```

## API

Requests to the domain require HTTP Basic Auth. Example:

```bash
curl -u demo:demo https://yippee-five.vercel.app/api/kudos
```

All endpoints return:

```json
{ "success": true, "data": {} }
```

or

```json
{
  "success": false,
  "error": { "code": "VALIDATION_ERROR", "message": "Invalid request" }
}
```

- `GET /api/employees`
- `GET /api/kudos`
- `POST /api/kudos`
- `POST /api/kudos/[id]/reaction`

## Limitations

- Domain access uses HTTP Basic Auth with demo credentials. Employee identity is still a demo dropdown selection.
- Google Sheets writes are not transaction-safe under concurrent updates.
- Reactions are a shared counter with no per-user tracking.
- Chat notification failures are logged without webhook secrets and do not roll back a saved Kudos.
- Employee `avatar` values should be public image URLs if used; otherwise initials are shown.
