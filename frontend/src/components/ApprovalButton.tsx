"use client";

import { useTransition } from "react";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { toggleFacilityApproval } from "@/serverAction/toggleFacilityApproval";

interface ApprovalButtonProps {
  facilityId: string;
  isApproved: boolean;
}

export default function ApprovalButton({ facilityId, isApproved }: ApprovalButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      const result = await toggleFacilityApproval(facilityId, !isApproved);
      if (result.error) {
        alert(result.error);
      }
    });
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all disabled:opacity-50 ${
        isApproved
          ? "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
          : "bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
      }`}
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : isApproved ? (
        <XCircle className="w-4 h-4" />
      ) : (
        <CheckCircle className="w-4 h-4" />
      )}
      {isApproved ? "Revoke Approval" : "Approve"}
    </button>
  );
}
