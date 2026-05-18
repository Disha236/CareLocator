"use server";

import { revalidatePath } from "next/cache";
import connectDB from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import { auth } from "@/auth";

export async function cancelAppointment(appointmentId: string) {
  try {
    // 1. Check Authentication
    const session = await auth();
    if (!session || !session.user) {
      return { error: "Unauthorized" };
    }

    await connectDB();

    // 2. Find the appointment and verify ownership
    const appointment = await Appointment.findById(appointmentId);
    
    if (!appointment) {
      return { error: "Appointment not found." };
    }

    // Ensure the user cancelling is the one who booked it
    if (appointment.patientId.toString() !== session.user.id) {
      return { error: "You do not have permission to cancel this appointment." };
    }

    // 3. Update status
    appointment.status = "cancelled";
    await appointment.save();

    // 4. Revalidate paths
    revalidatePath("/dashboard");
    revalidatePath(`/doctors/${appointment.doctorId}`);

    return { success: "Appointment cancelled successfully." };
  } catch (error) {
    console.error("Cancellation Error:", error);
    return { error: "Failed to cancel appointment. Please try again." };
  }
}
