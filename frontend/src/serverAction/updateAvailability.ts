"use server";

import { revalidatePath } from "next/cache";
import connectDB from "@/lib/mongodb";
import Doctor from "@/models/Doctor";
import { auth } from "@/auth";

export async function updateAvailability(slots: { day: string; time: string }[]) {
  try {
    const session = await auth();

    if (!session || session.user?.role !== "doctor") {
      return { error: "Unauthorized access. Doctors only." };
    }

    await connectDB();

    const doctor = await Doctor.findOne({ userId: session.user.id });
    if (!doctor) {
      return { error: "Doctor profile not found." };
    }

    doctor.availableSlots = slots;
    await doctor.save();

    revalidatePath("/dashboard/doctor");
    // Also revalidate the doctor's public profile so patients see new slots
    revalidatePath(`/doctors/${doctor._id}`);

    return { success: "Availability updated successfully." };
  } catch (error) {
    console.error("Update Availability Error:", error);
    return { error: "Failed to update availability." };
  }
}
