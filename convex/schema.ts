import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Minimal v1 schema aligned with the HTML prototype:
// - customer uploads receipt before an order can be approved
// - admin approves payment before order enters the kitchen/POS queue

export default defineSchema({
  locations: defineTable({
    name: v.string(),
    active: v.boolean(),
    createdAt: v.number(),
  }).index("by_active", ["active"]),

  menuCategories: defineTable({
    name: v.string(),
    sort: v.number(),
    active: v.boolean(),
    createdAt: v.number(),
  }).index("by_sort", ["sort"]),

  menuItems: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    price: v.number(), // stored in minor units (e.g. kobo) or whole units — decide later; prototype is display-only for now
    categoryId: v.optional(v.id("menuCategories")),
    imageUrl: v.optional(v.string()),
    active: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_active", ["active"])
    .index("by_category", ["categoryId"]),

  orders: defineTable({
    customerName: v.optional(v.string()),
    customerPhone: v.optional(v.string()),
    orderType: v.union(v.literal("pickup"), v.literal("delivery")),
    locationId: v.id("locations"),

    // Payment / verification
    receiptFileId: v.optional(v.id("_storage")),
    receiptFilename: v.optional(v.string()),
    paymentStatus: v.union(
      v.literal("awaiting_receipt"),
      v.literal("pending_verification"),
      v.literal("approved"),
      v.literal("rejected")
    ),

    // Order lifecycle
    orderStatus: v.union(
      v.literal("draft"),
      v.literal("queued"),
      v.literal("prepping"),
      v.literal("ready"),
      v.literal("completed"),
      v.literal("cancelled")
    ),

    currency: v.optional(v.string()),
    total: v.number(),

    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_paymentStatus", ["paymentStatus"])
    .index("by_orderStatus", ["orderStatus"])
    .index("by_location", ["locationId"]),

  orderItems: defineTable({
    orderId: v.id("orders"),
    menuItemId: v.optional(v.id("menuItems")),
    name: v.string(),
    unitPrice: v.number(),
    qty: v.number(),
    lineTotal: v.number(),
  }).index("by_order", ["orderId"]),

  orderEvents: defineTable({
    orderId: v.id("orders"),
    type: v.string(),
    message: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_order", ["orderId"]),
});
