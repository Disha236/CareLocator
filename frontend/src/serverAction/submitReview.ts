"use server";

import { revalidatePath } from "next/cache";
import connectDB from "@/lib/mongodb";
import Review from "@/models/Review";
import Doctor from "@/models/Doctor";
import { auth } from "@/auth";

export async function submitReview(formData: FormData) {
  try {
    // 1. Check Authentication
    const session = await auth();
    if (!session || !session.user) {
      return { error: "You must be logged in to submit a review." };
    }

    const userId = session.user.id;

    // 2. Parse input data
    const targetId = formData.get("targetId") as string;
    const targetModel = formData.get("targetModel") as string;
    const appointmentId = formData.get("appointmentId") as string;
    const rating = parseInt(formData.get("rating") as string, 10);
    const comment = formData.get("comment") as string;

    if (!targetId || !targetModel || !rating || rating < 1 || rating > 5) {
      return { error: "Missing or invalid review data." };
    }

    await connectDB();

    // 3. Create the review
    const newReview = new Review({
      userId,
      targetId,
      targetModel,
      appointmentId,
      rating,
      comment,
    });

    await newReview.save();

    // 4. Update the Target's Average Rating
    const allReviews = await Review.find({ targetId, targetModel });
    const reviewCount = allReviews.length;
    const averageRating = allReviews.reduce((acc, curr) => acc + curr.rating, 0) / reviewCount;

    const formattedRating = parseFloat(averageRating.toFixed(1));

    if (targetModel === 'Doctor') {
      await Doctor.findByIdAndUpdate(targetId, {
        averageRating: formattedRating,
        reviewCount
      });
      revalidatePath(`/doctors/${targetId}`);
    } else if (targetModel === 'Facility') {
      const Facility = (await import("@/models/Facility")).default;
      await Facility.findByIdAndUpdate(targetId, {
        averageRating: formattedRating,
        reviewCount
      });
      revalidatePath(`/facilities/${targetId}`);
    }

    // Revalidate dashboard so the review form disappears
    revalidatePath("/dashboard");

    return { success: "Review submitted successfully! Thank you for your feedback." };
  } catch (error: any) {
    if (error.code === 11000) {
      return { error: "You have already submitted a review for this appointment." };
    }
    console.error("Submit Review Error:", error);
    return { error: "Failed to submit review. Please try again." };
  }
}
