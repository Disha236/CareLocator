"use client";

import { useTransition } from "react";
import { Loader2, XCircle } from "lucide-react";
import { cancelAppointment } from "@/serverAction/cancelAppointment";

interface CancelButtonProps {
  appointmentId: string;
}

export default function CancelButton({ appointmentId }: CancelButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleCancel = () => {
    if (!confirm("Are you sure you want to cancel this appointment?")) return;

    startTransition(async () => {
      const result = await cancelAppointment(appointmentId);
      if (result.error) {
        alert(result.error);
      }
    });
  };

  return (
    <button
      onClick={handleCancel}
      disabled={isPending}
      className="flex items-center gap-1.5 text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <XCircle className="w-4 h-4" />
      )}
      Cancel
    </button>
  );
}
