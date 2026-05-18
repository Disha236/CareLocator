import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import connectDB from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import DoctorSchema from "@/models/Doctor";
import { auth } from "@/auth";

export async function POST(request: Request) {
  try {
    // 1. Verify User Authentication
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Parse request body
    const body = await request.json();
    const { appointmentId } = body;

    if (!appointmentId) {
      return NextResponse.json({ error: "Appointment ID is required" }, { status: 400 });
    }

    // 3. Connect to DB and fetch the appointment and doctor
    await connectDB();
    const appointment = await Appointment.findById(appointmentId).populate({
      path: 'doctorId',
      model: DoctorSchema,
      select: 'consultationFee'
    });

    if (!appointment) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    // Verify ownership
    if (appointment.patientId.toString() !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized access to this appointment" }, { status: 403 });
    }

    // 4. Extract Consultation Fee
    // Razorpay expects the amount in the smallest currency sub-unit (e.g., paise for INR, cents for USD)
    // Assuming INR for this implementation: 1 INR = 100 paise
    const amountInPaise = Math.round(appointment.doctorId.consultationFee * 100);

    // 5. Initialize Razorpay
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      console.error("Razorpay keys are missing from environment variables.");
      return NextResponse.json({ error: "Payment gateway configuration error" }, { status: 500 });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    // 6. Create Razorpay Order
    const orderOptions = {
      amount: amountInPaise,
      currency: "INR",
      receipt: appointmentId.toString(),
      payment_capture: 1, // Auto capture
    };

    const order = await razorpay.orders.create(orderOptions);

    // 7. Return Order details to frontend
    return NextResponse.json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: process.env.RAZORPAY_KEY_ID, // Safely pass public key to client
    });
    
  } catch (error: any) {
    console.error("Error creating Razorpay order:", error);
    return NextResponse.json(
      { error: "Failed to initialize payment gateway" },
      { status: 500 }
    );
  }
}
