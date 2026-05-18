"use server";

import { revalidatePath } from "next/cache";
import connectDB from "@/lib/mongodb";
import Facility from "@/models/Facility";
import { auth } from "@/auth";

export async function toggleFacilityApproval(facilityId: string, approve: boolean) {
  try {
    const session = await auth();

    // Verify admin role
    if (!session || session.user?.role !== "admin") {
      return { error: "Unauthorized access. Admins only." };
    }

    await connectDB();

    const facility = await Facility.findById(facilityId);
    if (!facility) {
      return { error: "Facility not found." };
    }

    facility.isApproved = approve;
    await facility.save();

    // Revalidate paths to reflect changes
    revalidatePath("/dashboard/admin");
    revalidatePath("/search");

    return { success: `Facility successfully ${approve ? 'approved' : 'rejected'}.` };
  } catch (error) {
    console.error("Toggle Approval Error:", error);
    return { error: "An unexpected error occurred." };
  }
}
