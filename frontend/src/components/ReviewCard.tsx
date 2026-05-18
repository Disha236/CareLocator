import { Star, User } from "lucide-react";

interface ReviewCardProps {
  reviewerName: string;
  rating: number;
  comment?: string;
  date: string;
}

export default function ReviewCard({ reviewerName, rating, comment, date }: ReviewCardProps) {
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </div>
          <div>
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">{reviewerName}</h4>
            <div className="flex items-center gap-1 mt-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3.5 h-3.5 ${
                    rating >= star
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300 dark:text-gray-700"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400">{date}</span>
      </div>
      
      {comment && (
        <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mt-2">
          "{comment}"
        </p>
      )}
    </div>
  );
}
