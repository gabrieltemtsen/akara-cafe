import { action } from "./_generated/server";
import { v } from "convex/values";

// Telegram notifications via a Convex HTTP Action.
// Set these env vars on your Convex deployment:
// - TELEGRAM_BOT_TOKEN
// - TELEGRAM_CHAT_ID

export const notifyNewOrder = action({
  args: {
    orderId: v.string(),
    locationName: v.string(),
    total: v.number(),
    orderType: v.string(),
    receiptFilename: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!token || !chatId) {
      // In dev we don't want to fail the whole order creation flow.
      return { ok: false, skipped: true, reason: "Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID" };
    }

    const text = [
      "🧾 New order awaiting payment approval",
      `Order: ${args.orderId}`,
      `Type: ${args.orderType}`,
      `Location: ${args.locationName}`,
      `Total: ${args.total}`,
      args.receiptFilename ? `Receipt: ${args.receiptFilename}` : "Receipt: (uploaded)",
      "\nApprove in /admin",
    ].join("\n");

    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, status: res.status, json };
    }

    return { ok: true, json };
  },
});
