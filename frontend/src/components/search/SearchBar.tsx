"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Loader2 } from "lucide-react";
import { useGeolocation } from "@/hooks/useGeolocation";

const SearchBar = () => {
  const router = useRouter();
  const { coordinates, error, isLoading, getLocation } = useGeolocation();
  
  const [query, setQuery] = useState("");

  const [isPending, startTransition] = useTransition();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Construct the query parameters
    const params = new URLSearchParams();
    
    if (query) {
      params.set("query", query);
    }
    
    if (coordinates) {
      params.set("lat", coordinates.lat.toString());
      params.set("lng", coordinates.lng.toString());
    }

    // Navigate to the search page with the parameters
    startTransition(() => {
      router.push(`/search?${params.toString()}`);
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <form 
        onSubmit={handleSearch}
        className="bg-white dark:bg-gray-800 p-2 sm:p-3 rounded-2xl shadow-xl shadow-blue-900/5 border border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row gap-2 transition-all"
      >
        {/* Keyword Input */}
        <div className="relative flex-grow flex items-center bg-gray-50 dark:bg-gray-900 rounded-xl px-4 py-3">
          <Search className="w-5 h-5 text-gray-400 mr-3 flex-shrink-0" />
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Specialty or Name (e.g., Pharmacy, Cardiology)" 
            className="bg-transparent border-none outline-none w-full text-gray-900 dark:text-white placeholder-gray-500"
          />
        </div>

        {/* Location Button */}
        <div className="relative flex items-center bg-gray-50 dark:bg-gray-900 rounded-xl border-t sm:border-t-0 sm:border-l border-gray-200 dark:border-gray-700 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800">
          <button
            type="button"
            onClick={getLocation}
            disabled={isLoading}
            className="flex items-center justify-center w-full h-full px-4 py-3 text-sm font-medium text-blue-600 dark:text-blue-400 focus:outline-none"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            ) : (
              <MapPin className="w-5 h-5 mr-2 flex-shrink-0" />
            )}
            {coordinates ? "Location Acquired" : "Use My Location"}
          </button>
        </div>

        {/* Submit Button */}
        <button 
          type="submit"
          disabled={isPending}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-xl transition-all duration-200 hover:shadow-lg focus:ring-4 focus:ring-blue-300 active:scale-95 w-full sm:w-auto flex-shrink-0 disabled:opacity-70 flex justify-center items-center"
        >
          {isPending ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Searching...
            </>
          ) : (
            "Search"
          )}
        </button>
      </form>

      {/* Error Message */}
      {error && (
        <p className="mt-2 text-sm text-red-500 text-center sm:text-left ml-2">
          {error}
        </p>
      )}
    </div>
  );
};

export default SearchBar;
