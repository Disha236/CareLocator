"use server";

import { revalidatePath } from "next/cache";
import connectDB from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import { auth } from "@/auth";

export async function bookAppointment(formData: FormData) {
  try {
    // 1. Check Authentication
    const session = await auth();
    if (!session || !session.user) {
      return { error: "You must be logged in to book an appointment." };
    }

    // Patient ID comes directly from the secure session token
    const patientId = session.user.id;

    // 2. Parse input data from the form
    const doctorId = formData.get("doctorId") as string;
    const facilityId = formData.get("facilityId") as string;
    const date = formData.get("date") as string;
    const time = formData.get("time") as string;

    if (!doctorId || !facilityId || !date || !time) {
      return { error: "Missing required booking information." };
    }

    // 3. Connect to Database
    await connectDB();

    // Optional: Add logic here to check if the slot is already booked
    // const existingBooking = await Appointment.findOne({ doctorId, date, time, status: { $ne: 'cancelled' } });
    // if (existingBooking) return { error: "This slot is no longer available." };

    // 4. Create and save the new appointment
    const newAppointment = new Appointment({
      patientId,
      doctorId,
      facilityId,
      date,
      time,
      status: "pending", // Default status
    });

    await newAppointment.save();

    // 5. Revalidate the path to ensure the UI updates to reflect the new booking state
    // We revalidate the specific doctor's page where the booking took place
    revalidatePath(`/doctors/${doctorId}`);
    
    // Also revalidate the dashboard where patients view their upcoming appointments
    revalidatePath("/dashboard");

    return { 
      success: "Appointment booked successfully! Proceeding to payment...", 
      appointmentId: newAppointment._id.toString() 
    };
  } catch (error: any) {
    console.error("Booking Error:", error);
    return { error: "An unexpected error occurred while booking. Please try again." };
  }
}
