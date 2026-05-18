import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Facility from "@/models/Facility";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const lat = searchParams.get("lat");
    const lng = searchParams.get("lng");
    const radius = searchParams.get("radius") || "5000"; // default 5km
    const type = searchParams.get("type");
    const minRating = searchParams.get("minRating");

    // Base query object (Task 6.1: Only show approved facilities)
    const query: any = { isApproved: true };

    // Apply type filter if provided
    if (type) {
      const types = type.split(",");
      query.type = { $in: types };
    }

    // Apply minimum rating filter
    if (minRating) {
      const min = parseFloat(minRating);
      if (!isNaN(min)) {
        query.averageRating = { $gte: min };
      }
    }

    // Apply geospatial query if coordinates are provided
    if (lat && lng) {
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lng);
      const maxDistanceInMeters = parseInt(radius, 10);

      if (!isNaN(latitude) && !isNaN(longitude)) {
        query.location = {
          $near: {
            $geometry: {
              type: "Point",
              coordinates: [longitude, latitude], // MongoDB expects [lng, lat]
            },
            $maxDistance: maxDistanceInMeters,
          },
        };
      } else {
        return NextResponse.json(
          { error: "Invalid latitude or longitude provided." },
          { status: 400 }
        );
      }
    }

    // Execute query
    // If no lat/lng is provided, it will just return all facilities (filtered by type if applicable)
    const facilities = await Facility.find(query).limit(50); // limit to prevent massive payloads

    return NextResponse.json({ success: true, count: facilities.length, data: facilities });
  } catch (error: any) {
    console.error("Error fetching facilities:", error);
    return NextResponse.json(
      { error: "Failed to fetch facilities." },
      { status: 500 }
    );
  }
}
