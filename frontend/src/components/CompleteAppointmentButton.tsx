"use client";

import { useTransition } from "react";
import { Loader2, CheckCircle } from "lucide-react";
import { updateAppointmentStatus } from "@/serverAction/updateAppointmentStatus";

interface CompleteAppointmentButtonProps {
  appointmentId: string;
}

export default function CompleteAppointmentButton({ appointmentId }: CompleteAppointmentButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleComplete = () => {
    if (!confirm("Are you sure you want to mark this appointment as completed?")) return;

    startTransition(async () => {
      const result = await updateAppointmentStatus(appointmentId, 'completed');
      if (result.error) {
        alert(result.error);
      }
    });
  };

  return (
    <button
      onClick={handleComplete}
      disabled={isPending}
      className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <CheckCircle className="w-4 h-4" />
      )}
      Mark as Completed
    </button>
  );
}
