"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Star } from "lucide-react";

export default function FilterPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Initialize state from URL params
  const currentTypes = searchParams.get("type")?.split(",") || [];
  const currentMinRating = searchParams.get("minRating") || "0";

  const handleTypeChange = (type: string) => {
    const params = new URLSearchParams(searchParams.toString());
    let newTypes = [...currentTypes];

    if (newTypes.includes(type)) {
      newTypes = newTypes.filter((t) => t !== type);
    } else {
      newTypes.push(type);
    }

    if (newTypes.length > 0) {
      params.set("type", newTypes.join(","));
    } else {
      params.delete("type");
    }

    router.push(`/search?${params.toString()}`);
  };

  const handleRatingChange = (rating: string) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (rating === "0") {
      params.delete("minRating");
    } else {
      params.set("minRating", rating);
    }

    router.push(`/search?${params.toString()}`);
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 shadow-sm sticky top-28">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Filters</h3>

      {/* Facility Type Filter */}
      <div className="mb-8">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wider">
          Facility Type
        </h4>
        <div className="space-y-3">
          {["hospital", "clinic", "pharmacy"].map((type) => (
            <label key={type} className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center">
                <input
                  type="checkbox"
                  checked={currentTypes.includes(type)}
                  onChange={() => handleTypeChange(type)}
                  className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-gray-300 dark:border-gray-600 checked:border-blue-600 checked:bg-blue-600 transition-all"
                />
                <svg
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white capitalize transition-colors">
                {type}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Minimum Rating Filter */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wider">
          Minimum Rating
        </h4>
        <div className="space-y-3">
          {[
            { value: "0", label: "Any Rating" },
            { value: "4", label: "4+ Stars" },
            { value: "3", label: "3+ Stars" },
          ].map((option) => (
            <label key={option.value} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="radio"
                name="minRating"
                value={option.value}
                checked={currentMinRating === option.value}
                onChange={() => handleRatingChange(option.value)}
                className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
              />
              <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                {option.value !== "0" && <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />}
                <span>{option.label}</span>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
