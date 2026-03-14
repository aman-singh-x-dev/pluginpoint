import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// ─────────────────────────────────────────────────────────────────────────────
// Create booking — status starts as pending_payment
// Slot is NOT decremented here. It is decremented only after payment verified.
// ─────────────────────────────────────────────────────────────────────────────
export const createBooking = mutation({
  args: {
    stationId: v.id("stations"),
    startTime: v.number(),
    endTime: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in to create booking");

    const station = await ctx.db.get(args.stationId);
    if (!station) throw new Error("Station not found");
    if (station.availableSlots <= 0) throw new Error("No available slots");

    const hours = (args.endTime - args.startTime) / (1000 * 60 * 60);
    if (hours <= 0) throw new Error("Invalid time range");

    const totalCost = parseFloat((hours * station.pricePerHour).toFixed(2));
    const bookingId = `BK${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    const newBookingId = await ctx.db.insert("bookings", {
      userId,
      stationId: args.stationId,
      startTime: args.startTime,
      endTime: args.endTime,
      totalCost,
      status: "pending_payment",
      paymentStatus: "pending",
      bookingId,
    });

    return { bookingId: newBookingId, bookingRef: bookingId, totalCost };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Get all bookings for logged-in user (with station details)
// ─────────────────────────────────────────────────────────────────────────────
export const getUserBookings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const withStations = await Promise.all(
      bookings.map(async (booking) => {
        const station = await ctx.db.get(booking.stationId);
        return { ...booking, station };
      })
    );

    // Sort newest first
    return withStations.sort((a, b) => b._creationTime - a._creationTime);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Cancel booking — handles both unpaid and paid (refund handled separately)
// ─────────────────────────────────────────────────────────────────────────────
export const cancelBooking = mutation({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");
    if (booking.userId !== userId) throw new Error("Not authorized to cancel this booking");
    if (booking.status === "cancelled") throw new Error("Already cancelled");
    if (booking.status === "completed") throw new Error("Cannot cancel a completed booking");

    // If payment was made — caller must use initiateRefund action first
    // This mutation just marks as cancelled for unpaid bookings
    if (booking.paymentStatus === "paid") {
      throw new Error("PAID_BOOKING — use refund flow");
    }

    await ctx.db.patch(args.bookingId, {
      status: "cancelled",
      paymentStatus: "failed",
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Mark booking as completed
// ─────────────────────────────────────────────────────────────────────────────
export const completeBooking = mutation({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");
    if (booking.userId !== userId) throw new Error("Not authorized");
    if (booking.status !== "active") throw new Error("Only active bookings can be completed");

    // Restore the slot
    const station = await ctx.db.get(booking.stationId);
    if (station) {
      await ctx.db.patch(booking.stationId, {
        availableSlots: Math.min(station.availableSlots + 1, station.totalSlots),
      });
    }

    await ctx.db.patch(args.bookingId, { status: "completed" });
  },
});
