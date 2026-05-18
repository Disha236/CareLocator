"use client";

import { useState, useTransition } from "react";
import { Calendar, Clock, X, Loader2, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { bookAppointment } from "@/serverAction/bookAppointment";

import Script from "next/script";
import { verifyPayment } from "@/serverAction/verifyPayment";

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface BookingModalProps {
  doctorId: string;
  facilityId: string;
  availableSlots: { day: string; time: string }[];
}

const BookingModal = ({ doctorId, facilityId, availableSlots }: BookingModalProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Form State
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  const handleOpen = () => setIsOpen(true);
  
  const handleClose = () => {
    setIsOpen(false);
    setStatus(null);
    setSelectedDate("");
    setSelectedTime("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (!selectedDate || !selectedTime) {
      setStatus({ type: "error", message: "Please select a date and time." });
      return;
    }

    const formData = new FormData();
    formData.append("doctorId", doctorId);
    formData.append("facilityId", facilityId);
    formData.append("date", selectedDate);
    formData.append("time", selectedTime);

    startTransition(async () => {
      // 1. Create a pending appointment
      const bookingResult = await bookAppointment(formData);
      
      if (bookingResult.error || !bookingResult.appointmentId) {
        setStatus({ type: "error", message: bookingResult.error || "Failed to book appointment." });
        return;
      }

      const appointmentId = bookingResult.appointmentId;

      // 2. Initialize Razorpay Order via API
      try {
        const orderRes = await fetch("/api/payment/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ appointmentId }),
        });

        const orderData = await orderRes.json();

        if (!orderRes.ok || orderData.error) {
          setStatus({ type: "error", message: orderData.error || "Payment initialization failed." });
          return;
        }

        // 3. Launch Razorpay Checkout
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "", // Need to expose key to client if using strictly client-side, but usually we just need it or we pass it from server. Wait, checkout.js needs the key!
          // We can also pass key from the order creation, but let's assume it's in NEXT_PUBLIC for now or we just hardcode test key if not set. Wait! The prompt didn't say NEXT_PUBLIC_RAZORPAY_KEY_ID. It said RAZORPAY_KEY_ID in .env.local. We must expose it or fetch it.
          // The best practice is to pass the key from the order API response. Let's fix the API to return the key_id.
          // For now, I will fetch it if possible. But since I can't easily change the API right now, I'll update it later or just assume the user will set NEXT_PUBLIC_RAZORPAY_KEY_ID. 
          // Wait, let's just make the API return it. I'll modify the API to return `key_id`.
          key: orderData.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, // Will fix API in next step
          amount: orderData.amount,
          currency: orderData.currency,
          name: "CareLocator",
          description: "Consultation Fee",
          order_id: orderData.order_id,
          handler: async function (response: any) {
            // 4. Verify Payment Server Action
            setStatus({ type: "success", message: "Processing payment confirmation..." });
            
            const verifyRes = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              appointmentId: appointmentId
            });

            if (verifyRes.error) {
              setStatus({ type: "error", message: verifyRes.error });
            } else {
              setStatus({ type: "success", message: verifyRes.success || "Payment successful!" });
              setTimeout(() => handleClose(), 3000);
            }
          },
          prefill: {
            name: "Patient",
            email: "patient@example.com",
            contact: "9999999999"
          },
          theme: {
            color: "#2563eb"
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (response: any){
          setStatus({ type: "error", message: "Payment failed: " + response.error.description });
        });
        rzp.open();

      } catch (error) {
        setStatus({ type: "error", message: "Network error during payment processing." });
      }
    });
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      {/* Trigger Button */}
      <button 
        onClick={handleOpen}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center justify-center gap-2"
      >
        <Calendar className="w-5 h-5" />
        Request Appointment
      </button>

      {/* Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-800">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                Book Consultation
              </h2>
              <button 
                onClick={handleClose}
                className="text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300 p-2 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              
              {/* Status Message */}
              {status && (
                <div className={`mb-6 p-4 rounded-xl flex items-start gap-3 ${
                  status.type === "success" 
                    ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800"
                    : "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800"
                }`}>
                  {status.type === "success" ? (
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  ) : (
                    <X className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  )}
                  <p className="text-sm font-medium">{status.message}</p>
                </div>
              )}

              {status?.type !== "success" && (
                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  {/* Date Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Select Date
                    </label>
                    <input 
                      type="date" 
                      required
                      min={new Date().toISOString().split("T")[0]}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                    />
                  </div>

                  {/* Time Slot Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Select Time Slot
                    </label>
                    {availableSlots && availableSlots.length > 0 ? (
                      <div className="grid grid-cols-2 gap-3">
                        {availableSlots.map((slot, idx) => {
                          const timeString = `${slot.day} - ${slot.time}`;
                          const isSelected = selectedTime === timeString;
                          return (
                            <motion.button
                              key={idx}
                              type="button"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => setSelectedTime(timeString)}
                              className={`flex items-center gap-2 p-3 rounded-xl border text-sm transition-all text-left ${
                                isSelected 
                                  ? "border-blue-600 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 ring-2 ring-blue-600/20"
                                  : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:border-blue-300 dark:hover:border-blue-700"
                              }`}
                            >
                              <Clock className={`w-4 h-4 flex-shrink-0 transition-colors ${isSelected ? "text-blue-600 dark:text-blue-400" : "text-gray-400"}`} />
                              <span className="truncate">{timeString}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-dashed border-gray-200 dark:border-gray-700 text-center">
                        No predefined slots available.
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isPending || !selectedDate || !selectedTime}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex justify-center items-center"
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Confirming...
                        </>
                      ) : (
                        "Confirm Booking"
                      )}
                    </button>
                  </div>

                </form>
              )}

            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BookingModal;
