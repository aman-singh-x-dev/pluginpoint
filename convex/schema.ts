import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  stations: defineTable({
    name: v.string(),
    address: v.string(),
    latitude: v.number(),
    longitude: v.number(),
    plugTypes: v.array(v.string()),
    totalSlots: v.number(),
    availableSlots: v.number(),
    pricePerHour: v.number(),
    amenities: v.array(v.string()),
    ownerId: v.id("users"),
    isApproved: v.boolean(),
    rating: v.optional(v.number()),
    totalReviews: v.optional(v.number()),
  })
    .index("by_owner", ["ownerId"])
    .index("by_location", ["latitude", "longitude"])
    .index("by_approved", ["isApproved"]),

  bookings: defineTable({
    userId: v.id("users"),
    stationId: v.id("stations"),
    startTime: v.number(),
    endTime: v.number(),
    totalCost: v.number(),
    status: v.union(
      v.literal("pending_payment"),
      v.literal("active"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    bookingId: v.string(),
    paymentStatus: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("paid"),
        v.literal("failed"),
        v.literal("refunded")
      )
    ),
    razorpayOrderId: v.optional(v.string()),
    razorpayPaymentId: v.optional(v.string()),
    razorpaySignature: v.optional(v.string()),
    paidAt: v.optional(v.number()),
    refundId: v.optional(v.string()),
    refundedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_station", ["stationId"])
    .index("by_status", ["status"]),

  reviews: defineTable({
    userId: v.id("users"),
    stationId: v.id("stations"),
    rating: v.number(),
    comment: v.string(),
    userName: v.string(),
  })
    .index("by_station", ["stationId"])
    .index("by_user", ["userId"]),

  userProfiles: defineTable({
    userId: v.id("users"),
    role: v.union(v.literal("user"), v.literal("owner"), v.literal("admin")),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    phone: v.optional(v.string()),
  }).index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
