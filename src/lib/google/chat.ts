import "server-only";

import { CATEGORY_LABELS, type Kudos } from "@/features/kudos/types";
import { getGoogleChatWebhookUrl } from "@/lib/config";

function buildKudosMessage(kudos: Kudos): string {
  return [
    "🎉 New Kudos!",
    "",
    `${kudos.fromName} appreciated ${kudos.toName}`,
    "",
    `"${kudos.message}"`,
    "",
    `Category: ${CATEGORY_LABELS[kudos.category]}`,
  ].join("\n");
}

export async function notifyNewKudos(kudos: Kudos): Promise<void> {
  const webhookUrl = getGoogleChatWebhookUrl();

  if (!webhookUrl) {
    console.error("Google Chat notification skipped: webhook is not configured");
    return;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify({ text: buildKudosMessage(kudos) }),
    });

    if (!response.ok) {
      console.error("Google Chat notification failed", {
        status: response.status,
      });
    }
  } catch {
    console.error("Google Chat notification failed");
  }
}
