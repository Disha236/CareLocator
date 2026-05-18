"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import connectDB from "@/lib/mongodb";
import Appointment from "@/models/Appointment";

interface VerifyPaymentParams {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  appointmentId: string;
}

export async function verifyPayment({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
  appointmentId,
}: VerifyPaymentParams) {
  try {
    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      return { error: "Payment gateway configuration error" };
    }

    // Razorpay signature verification logic
    // generated_signature = hmac_sha256(order_id + "|" + razorpay_payment_id, secret);
    const generated_signature = crypto
      .createHmac("sha256", secret)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generated_signature !== razorpay_signature) {
      return { error: "Payment verification failed. Invalid signature." };
    }

    // Payment is verified, update the appointment status
    await connectDB();
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return { error: "Appointment not found." };
    }

    appointment.status = "confirmed";
    appointment.paymentStatus = "paid";
    await appointment.save();

    // Revalidate UI
    revalidatePath("/dashboard");
    revalidatePath(`/doctors/${appointment.doctorId}`);

    return { success: "Payment verified and appointment confirmed!" };
  } catch (error) {
    console.error("Payment verification error:", error);
    return { error: "An error occurred while verifying the payment." };
  }
}
