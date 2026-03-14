import { mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createSampleData = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const existingStations = await ctx.db.query("stations").collect();
    if (existingStations.length > 0) {
      return { message: "Sample data already exists" };
    }

    const sampleStations = [
      {
        name: "Nagpur EV Hub — Sitabuldi",
        address: "Sitabuldi Main Road, Nagpur, Maharashtra 440012",
        latitude: 21.1458,
        longitude: 79.0882,
        plugTypes: ["Type 2", "CCS", "CHAdeMO"],
        totalSlots: 8,
        availableSlots: 3,
        pricePerHour: 12,
        amenities: ["WiFi", "Cafe", "Restroom"],
        ownerId: userId,
        isApproved: true,
        rating: 4.5,
        totalReviews: 23,
      },
      {
        name: "Mumbai Fast Charge — Bandra",
        address: "Linking Road, Bandra West, Mumbai, Maharashtra 400050",
        latitude: 19.0596,
        longitude: 72.8295,
        plugTypes: ["Tesla", "CCS", "Type 2"],
        totalSlots: 12,
        availableSlots: 7,
        pricePerHour: 18,
        amenities: ["WiFi", "Shopping", "Parking"],
        ownerId: userId,
        isApproved: true,
        rating: 4.8,
        totalReviews: 45,
      },
      {
        name: "Pune Green Charge — Koregaon Park",
        address: "North Main Road, Koregaon Park, Pune, Maharashtra 411001",
        latitude: 18.5362,
        longitude: 73.8938,
        plugTypes: ["Type 1", "Type 2", "CCS"],
        totalSlots: 6,
        availableSlots: 2,
        pricePerHour: 10,
        amenities: ["WiFi", "Cafe"],
        ownerId: userId,
        isApproved: true,
        rating: 4.2,
        totalReviews: 18,
      },
      {
        name: "Delhi PowerUp — Connaught Place",
        address: "Block A, Connaught Place, New Delhi 110001",
        latitude: 28.6315,
        longitude: 77.2167,
        plugTypes: ["CCS", "CHAdeMO", "Tesla"],
        totalSlots: 10,
        availableSlots: 5,
        pricePerHour: 15,
        amenities: ["Cafe", "Restroom", "Shopping"],
        ownerId: userId,
        isApproved: true,
        rating: 4.6,
        totalReviews: 32,
      },
      {
        name: "Bangalore EcoCharge — Indiranagar",
        address: "100 Feet Road, Indiranagar, Bangalore, Karnataka 560038",
        latitude: 12.9784,
        longitude: 77.6408,
        plugTypes: ["Type 2", "CCS"],
        totalSlots: 4,
        availableSlots: 0,
        pricePerHour: 8,
        amenities: ["WiFi"],
        ownerId: userId,
        isApproved: true,
        rating: 4.0,
        totalReviews: 12,
      },
      {
        name: "Hyderabad PlugPoint — HITEC City",
        address: "Madhapur, HITEC City, Hyderabad, Telangana 500081",
        latitude: 17.4504,
        longitude: 78.3808,
        plugTypes: ["Type 1", "Type 2", "CCS", "CHAdeMO"],
        totalSlots: 15,
        availableSlots: 8,
        pricePerHour: 14,
        amenities: ["WiFi", "Cafe", "Restroom", "Parking"],
        ownerId: userId,
        isApproved: true,
        rating: 4.7,
        totalReviews: 56,
      },
      {
        name: "Chennai SpeedCharge — Anna Nagar",
        address: "2nd Avenue, Anna Nagar, Chennai, Tamil Nadu 600040",
        latitude: 13.0856,
        longitude: 80.2107,
        plugTypes: ["Type 2", "CCS"],
        totalSlots: 6,
        availableSlots: 6,
        pricePerHour: 11,
        amenities: ["WiFi", "Parking"],
        ownerId: userId,
        isApproved: true,
        rating: 4.3,
        totalReviews: 9,
      },
      {
        name: "Nagpur SuperCharge — Dharampeth",
        address: "Wardha Road, Dharampeth, Nagpur, Maharashtra 440010",
        latitude: 21.1391,
        longitude: 79.0750,
        plugTypes: ["CCS", "Tesla"],
        totalSlots: 8,
        availableSlots: 4,
        pricePerHour: 16,
        amenities: ["Cafe", "WiFi"],
        ownerId: userId,
        isApproved: false,
      },
    ];

    for (const station of sampleStations) {
      await ctx.db.insert("stations", station);
    }

    return { message: "Sample data created successfully!", stationsCreated: sampleStations.length };
  },
});
