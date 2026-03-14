import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getNearbyStations = query({
  args: {
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
    radius: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const stations = await ctx.db
      .query("stations")
      .withIndex("by_approved", (q) => q.eq("isApproved", true))
      .collect();

    // In a real app, you'd filter by distance using the lat/lng
    return stations;
  },
});

export const getStationById = query({
  args: { stationId: v.id("stations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.stationId);
  },
});

export const addStation = mutation({
  args: {
    name: v.string(),
    address: v.string(),
    latitude: v.number(),
    longitude: v.number(),
    plugTypes: v.array(v.string()),
    totalSlots: v.number(),
    pricePerHour: v.number(),
    amenities: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to add a station");
    }

    return await ctx.db.insert("stations", {
      ...args,
      ownerId: userId,
      availableSlots: args.totalSlots,
      isApproved: false,
    });
  },
});

export const updateStation = mutation({
  args: {
    stationId: v.id("stations"),
    name: v.optional(v.string()),
    address: v.optional(v.string()),
    plugTypes: v.optional(v.array(v.string())),
    totalSlots: v.optional(v.number()),
    pricePerHour: v.optional(v.number()),
    amenities: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    const station = await ctx.db.get(args.stationId);
    if (!station) {
      throw new Error("Station not found");
    }

    if (station.ownerId !== userId) {
      throw new Error("Not authorized to update this station");
    }

    const { stationId, ...updates } = args;
    await ctx.db.patch(stationId, updates);
  },
});

export const getOwnerStations = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    return await ctx.db
      .query("stations")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .collect();
  },
});

export const getPendingStations = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();
    if (!profile || profile.role !== "admin") return [];
    return await ctx.db
      .query("stations")
      .withIndex("by_approved", (q) => q.eq("isApproved", false))
      .collect();
  },
});

export const approveStation = mutation({
  args: {
    stationId: v.id("stations"),
    approved: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    // Check if user is admin
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (!profile || profile.role !== "admin") {
      throw new Error("Admin access required");
    }

    await ctx.db.patch(args.stationId, { isApproved: args.approved });
  },
});
