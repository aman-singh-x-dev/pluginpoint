import { action, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";

// ─────────────────────────────────────────────────────────────────────────────
// 1. Create a Razorpay order (called BEFORE opening checkout popup)
// ─────────────────────────────────────────────────────────────────────────────
export const createRazorpayOrder = action({
  args: {
    amount: v.number(),       // in ₹ rupees
    bookingRef: v.string(),
    stationName: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) throw new Error("Razorpay keys not configured on server");

    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
      },
      body: JSON.stringify({
        amount: Math.round(args.amount * 100), // paise
        currency: "INR",
        receipt: args.bookingRef.substring(0, 40),
        notes: {
          station: args.stationName,
          platform: "PlugInPoint",
        },
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(`Razorpay order failed: ${err?.error?.description || "Unknown error"}`);
    }

    const order = await response.json();
    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId, // safe to send to client — it's the public key
    };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. Verify payment signature and activate booking
// ─────────────────────────────────────────────────────────────────────────────
export const verifyAndConfirmBooking = action({
  args: {
    bookingId: v.id("bookings"),
    razorpayOrderId: v.string(),
    razorpayPaymentId: v.string(),
    razorpaySignature: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) throw new Error("Razorpay secret not configured");

    // Verify HMAC-SHA256 signature  (standard Razorpay method)
    const body = `${args.razorpayOrderId}|${args.razorpayPaymentId}`;
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(keySecret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const sigBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(body));
    const expected = Array.from(new Uint8Array(sigBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    if (expected !== args.razorpaySignature) {
      throw new Error("Payment signature verification failed — possible fraud attempt");
    }

    // All good — update booking in DB
    await ctx.runMutation(api.payments.activateBookingAfterPayment, {
      bookingId: args.bookingId,
      razorpayOrderId: args.razorpayOrderId,
      razorpayPaymentId: args.razorpayPaymentId,
      razorpaySignature: args.razorpaySignature,
    });

    return { success: true };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. Internal mutation — activate booking + decrement slot after payment
// ─────────────────────────────────────────────────────────────────────────────
export const activateBookingAfterPayment = mutation({
  args: {
    bookingId: v.id("bookings"),
    razorpayOrderId: v.string(),
    razorpayPaymentId: v.string(),
    razorpaySignature: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");
    if (booking.userId !== userId) throw new Error("Unauthorized");
    if (booking.paymentStatus === "paid") return; // idempotent — already processed

    // Activate booking and store payment details
    await ctx.db.patch(args.bookingId, {
      status: "active",
      paymentStatus: "paid",
      razorpayOrderId: args.razorpayOrderId,
      razorpayPaymentId: args.razorpayPaymentId,
      razorpaySignature: args.razorpaySignature,
      paidAt: Date.now(),
    });

    // Now decrement the slot (slot stays available until payment confirmed)
    const station = await ctx.db.get(booking.stationId);
    if (station && station.availableSlots > 0) {
      await ctx.db.patch(booking.stationId, {
        availableSlots: station.availableSlots - 1,
      });
    }
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. Initiate Razorpay refund when user cancels a paid booking
// ─────────────────────────────────────────────────────────────────────────────
export const initiateRefund = action({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args): Promise<{ success: boolean; refundId: string }> => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    // Fetch booking directly to avoid circular reference
    const booking = await ctx.runQuery(api.payments.getBookingById, {
      bookingId: args.bookingId,
    }) as {
      _id: string;
      userId: string;
      totalCost: number;
      paymentStatus?: string;
      razorpayPaymentId?: string;
    } | null;

    if (!booking) throw new Error("Booking not found");
    if (booking.userId !== userId) throw new Error("Unauthorized");
    if (booking.paymentStatus !== "paid") throw new Error("No payment to refund");
    if (!booking.razorpayPaymentId) throw new Error("Payment ID missing");

    const keyId = process.env.RAZORPAY_KEY_ID as string;
    const keySecret = process.env.RAZORPAY_KEY_SECRET as string;
    if (!keyId || !keySecret) throw new Error("Razorpay keys not configured");

    const response: Response = await fetch(
      `https://api.razorpay.com/v1/payments/${booking.razorpayPaymentId}/refund`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
        },
        body: JSON.stringify({
          amount: Math.round(booking.totalCost * 100),
          notes: {
            reason: "Booking cancelled by user",
            platform: "PlugInPoint",
          },
        }),
      }
    );

    if (!response.ok) {
      const err = await response.json() as { error?: { description?: string } };
      throw new Error(`Refund failed: ${err?.error?.description || "Unknown error"}`);
    }

    const refund = await response.json() as { id: string };

    await ctx.runMutation(api.payments.markRefunded, {
      bookingId: args.bookingId,
      refundId: refund.id,
    });

    return { success: true, refundId: refund.id };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. Mark booking as refunded + restore slot
// ─────────────────────────────────────────────────────────────────────────────
export const markRefunded = mutation({
  args: {
    bookingId: v.id("bookings"),
    refundId: v.string(),
  },
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");

    await ctx.db.patch(args.bookingId, {
      status: "cancelled",
      paymentStatus: "refunded",
      refundId: args.refundId,
      refundedAt: Date.now(),
    });

    // Restore the slot
    const station = await ctx.db.get(booking.stationId);
    if (station) {
      await ctx.db.patch(booking.stationId, {
        availableSlots: station.availableSlots + 1,
      });
    }
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. Query helpers
// ─────────────────────────────────────────────────────────────────────────────
export const getBookingById = query({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.bookingId);
  },
});

export const getPaymentReceipt = query({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const booking = await ctx.db.get(args.bookingId);
    if (!booking || booking.userId !== userId) return null;

    const station = await ctx.db.get(booking.stationId);
    const user = await ctx.db.get(userId);

    return { ...booking, station, user };
  },
});

// Revenue for owner dashboard — sum of all paid bookings for their stations
export const getOwnerRevenue = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return { totalRevenue: 0, totalBookings: 0, recentPayments: [] };

    const ownerStations = await ctx.db
      .query("stations")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .collect();

    const stationIds = new Set(ownerStations.map((s) => s._id));

    const allBookings = await ctx.db
      .query("bookings")
      .filter((q) => q.eq(q.field("paymentStatus"), "paid"))
      .collect();

    const ownerBookings = allBookings.filter((b) => stationIds.has(b.stationId));

    const totalRevenue = ownerBookings.reduce((sum, b) => sum + b.totalCost, 0);

    // Recent payments (last 10) with station name
    const recent = await Promise.all(
      ownerBookings
        .sort((a, b) => (b.paidAt || 0) - (a.paidAt || 0))
        .slice(0, 10)
        .map(async (b) => {
          const station = await ctx.db.get(b.stationId);
          return { ...b, stationName: station?.name || "Unknown" };
        })
    );

    // Platform fee: 8%
    const platformFee = totalRevenue * 0.08;
    const netRevenue = totalRevenue - platformFee;

    return {
      totalRevenue,
      netRevenue,
      platformFee,
      totalBookings: ownerBookings.length,
      recentPayments: recent,
    };
  },
});

// Total platform revenue for admin
export const getAdminRevenue = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();
    if (!profile || profile.role !== "admin") throw new Error("Admin only");

    const paidBookings = await ctx.db
      .query("bookings")
      .filter((q) => q.eq(q.field("paymentStatus"), "paid"))
      .collect();

    const total = paidBookings.reduce((s, b) => s + b.totalCost, 0);
    return {
      totalRevenue: total,
      platformRevenue: total * 0.08,
      totalPaidBookings: paidBookings.length,
    };
  },
});
