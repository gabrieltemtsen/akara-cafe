import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createPendingOrder = mutation({
  args: {
    orderType: v.union(v.literal("pickup"), v.literal("delivery")),
    locationId: v.id("locations"),
    items: v.array(
      v.object({
        menuItemId: v.optional(v.id("menuItems")),
        name: v.string(),
        unitPrice: v.number(),
        qty: v.number(),
      })
    ),
    customerName: v.optional(v.string()),
    customerPhone: v.optional(v.string()),
    receiptFileId: v.id("_storage"),
    receiptFilename: v.optional(v.string()),
    currency: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const total = args.items.reduce((acc, it) => acc + it.unitPrice * it.qty, 0);

    const orderId = await ctx.db.insert("orders", {
      customerName: args.customerName,
      customerPhone: args.customerPhone,
      orderType: args.orderType,
      locationId: args.locationId,
      receiptFileId: args.receiptFileId,
      receiptFilename: args.receiptFilename,
      paymentStatus: "pending_verification",
      orderStatus: "draft", // not queued until admin approves
      currency: args.currency,
      total,
      createdAt: now,
      updatedAt: now,
    });

    for (const it of args.items) {
      await ctx.db.insert("orderItems", {
        orderId,
        menuItemId: it.menuItemId,
        name: it.name,
        unitPrice: it.unitPrice,
        qty: it.qty,
        lineTotal: it.unitPrice * it.qty,
      });
    }

    await ctx.db.insert("orderEvents", {
      orderId,
      type: "order_created",
      message: "Order created and awaiting payment verification.",
      createdAt: now,
    });

    // Telegram notify will be triggered by HTTP action (server-side) in v1.
    return { orderId };
  },
});

export const getOrder = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const order = await ctx.db.get(args.orderId);
    if (!order) return null;
    const items = await ctx.db
      .query("orderItems")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .collect();
    const events = await ctx.db
      .query("orderEvents")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .collect();

    return { order, items, events };
  },
});

export const listPendingVerification = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("orders")
      .withIndex("by_paymentStatus", (q) => q.eq("paymentStatus", "pending_verification"))
      .order("desc")
      .collect();
  },
});

export const approvePayment = mutation({
  args: {
    orderId: v.id("orders"),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Order not found");

    await ctx.db.patch(args.orderId, {
      paymentStatus: "approved",
      orderStatus: "queued",
      updatedAt: now,
    });

    await ctx.db.insert("orderEvents", {
      orderId: args.orderId,
      type: "payment_approved",
      message: args.note ?? "Payment approved. Order queued.",
      createdAt: now,
    });

    return { ok: true };
  },
});

export const rejectPayment = mutation({
  args: {
    orderId: v.id("orders"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Order not found");

    await ctx.db.patch(args.orderId, {
      paymentStatus: "rejected",
      orderStatus: "draft",
      updatedAt: now,
    });

    await ctx.db.insert("orderEvents", {
      orderId: args.orderId,
      type: "payment_rejected",
      message: args.reason ?? "Payment rejected.",
      createdAt: now,
    });

    return { ok: true };
  },
});
