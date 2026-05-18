"use server";

import { revalidatePath } from "next/cache";
import connectDB from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import Doctor from "@/models/Doctor";
import { auth } from "@/auth";

export async function updateAppointmentStatus(appointmentId: string, status: string) {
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

    const appointment = await Appointment.findOne({ _id: appointmentId, doctorId: doctor._id });
    if (!appointment) {
      return { error: "Appointment not found or unauthorized." };
    }

    appointment.status = status;
    await appointment.save();

    revalidatePath("/dashboard/doctor");

    return { success: "Appointment status updated successfully." };
  } catch (error) {
    console.error("Update Appointment Status Error:", error);
    return { error: "Failed to update appointment status." };
  }
}
