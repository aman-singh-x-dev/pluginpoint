import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const addReview = mutation({
  args: {
    stationId: v.id("stations"),
    rating: v.number(),
    comment: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to add review");
    }

    const user = await ctx.db.get(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Check if user has already reviewed this station
    const existingReview = await ctx.db
      .query("reviews")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("stationId"), args.stationId))
      .first();

    if (existingReview) {
      throw new Error("You have already reviewed this station");
    }

    // Add review
    await ctx.db.insert("reviews", {
      userId,
      stationId: args.stationId,
      rating: args.rating,
      comment: args.comment,
      userName: user.name || user.email || "Anonymous",
    });

    // Update station rating
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_station", (q) => q.eq("stationId", args.stationId))
      .collect();

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0) + args.rating;
    const totalReviews = reviews.length + 1;
    const averageRating = totalRating / totalReviews;

    await ctx.db.patch(args.stationId, {
      rating: averageRating,
      totalReviews,
    });
  },
});

export const getReviewsByStation = query({
  args: { stationId: v.id("stations") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reviews")
      .withIndex("by_station", (q) => q.eq("stationId", args.stationId))
      .collect();
  },
});
