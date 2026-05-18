"use client";

import { useState, useTransition } from "react";
import { Star, Loader2, CheckCircle2 } from "lucide-react";
import { submitReview } from "@/serverAction/submitReview";

interface ReviewFormProps {
  targetId: string;
  targetModel: 'Doctor' | 'Facility';
  appointmentId: string;
}

export default function ReviewForm({ targetId, targetModel, appointmentId }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (rating === 0) {
      setStatus({ type: "error", message: "Please select a star rating." });
      return;
    }

    const formData = new FormData();
    formData.append("targetId", targetId);
    formData.append("targetModel", targetModel);
    formData.append("appointmentId", appointmentId);
    formData.append("rating", rating.toString());
    formData.append("comment", comment);

    startTransition(async () => {
      const result = await submitReview(formData);
      
      if (result.error) {
        setStatus({ type: "error", message: result.error });
      } else {
        setStatus({ type: "success", message: result.success || "Review submitted!" });
        setIsSubmitted(true);
      }
    });
  };

  if (isSubmitted) {
    return (
      <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3">
        <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
        <p className="text-sm font-medium text-green-700 dark:text-green-400">
          Thank you for your feedback!
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
      <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Leave a Review</h4>
      
      <form onSubmit={handleSubmit}>
        
        {/* Star Selection */}
        <div className="flex items-center gap-1 mb-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className="focus:outline-none transition-transform hover:scale-110"
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              onClick={() => setRating(star)}
            >
              <Star 
                className={`w-6 h-6 ${
                  (hoveredRating || rating) >= star 
                    ? "fill-yellow-400 text-yellow-400" 
                    : "text-gray-300 dark:text-gray-600"
                } transition-colors`} 
              />
            </button>
          ))}
        </div>

        {/* Comment Input */}
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience (optional)..."
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mb-3 outline-none resize-none"
          rows={3}
        />

        {/* Status Message */}
        {status && (
          <p className={`text-sm mb-3 ${status.type === 'error' ? 'text-red-500' : 'text-green-500'}`}>
            {status.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending || rating === 0}
          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2 px-6 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            "Submit Review"
          )}
        </button>
      </form>
    </div>
  );
}
