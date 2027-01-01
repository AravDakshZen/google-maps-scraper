import { getDb } from "./mongodb";
import { CrmSettings } from "./types";

export async function triggerWebhook(
  event: string,
  payload: Record<string, unknown>
): Promise<void> {
  try {
    const db = await getDb();
    const settings = await db
      .collection<CrmSettings>("settings")
      .findOne({ key: "global" });

    if (!settings?.webhookUrl) return;
    if (
      Array.isArray(settings.webhookEvents) &&
      settings.webhookEvents.length > 0 &&
      !settings.webhookEvents.includes(event)
    ) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    await fetch(settings.webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event,
        timestamp: new Date().toISOString(),
        data: payload,
      }),
      signal: controller.signal,
    }).catch(() => undefined);
    clearTimeout(timer);
  } catch {
    // Webhooks must never break primary CRM writes
  }
}
