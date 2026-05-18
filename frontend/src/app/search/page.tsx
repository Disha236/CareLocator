import { Suspense } from "react";
import Link from "next/link";
import FacilityCard from "@/components/search/FacilityCard";
import SearchBar from "@/components/search/SearchBar";
import FilterPanel from "@/components/search/FilterPanel";
import { Stethoscope } from "lucide-react";

// In Next.js 15, searchParams is a Promise
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

async function getFacilities(lat?: string, lng?: string, query?: string) {
  // Construct the URL parameters
  const params = new URLSearchParams();
  
  if (lat && lng) {
    params.append("lat", lat);
    params.append("lng", lng);
  }
  
  // For this simple implementation, we'll map the keyword 'query' to our 'type' filter if it matches
  // In a real app, you'd use a full text search index ($text) alongside $near
  if (query && ['hospital', 'pharmacy', 'clinic'].includes(query.toLowerCase())) {
    // We only set it if the user typed it in the search bar and it's a valid type
    // If they use checkboxes, it comes via searchParams in the main component
    params.append("type", query.toLowerCase());
  }

  // Use absolute URL for Server Component fetch
  // Fallback to localhost if NEXT_PUBLIC_APP_URL is not set
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const url = `${baseUrl}/api/facilities?${params.toString()}`;

  try {
    // Next.js handles caching/deduplication. 
    // { cache: 'no-store' } ensures dynamic data on every search
    const res = await fetch(url, { cache: "no-store" });
    
    if (!res.ok) {
      throw new Error(`Failed to fetch: ${res.statusText}`);
    }

    const data = await res.json();
    return data.data || [];
  } catch (error) {
    console.error("Error fetching facilities:", error);
    return [];
  }
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // Await the searchParams promise (Next.js 15 requirement)
  const resolvedParams = await searchParams;
  
  const lat = typeof resolvedParams.lat === 'string' ? resolvedParams.lat : undefined;
  const lng = typeof resolvedParams.lng === 'string' ? resolvedParams.lng : undefined;
  const query = typeof resolvedParams.query === 'string' ? resolvedParams.query : undefined;

  const type = typeof resolvedParams.type === 'string' ? resolvedParams.type : undefined;
  const minRating = typeof resolvedParams.minRating === 'string' ? resolvedParams.minRating : undefined;

  // Re-construct the full query params to pass to the API
  const params = new URLSearchParams();
  if (lat && lng) {
    params.append("lat", lat);
    params.append("lng", lng);
  }
  if (query) {
    if (['hospital', 'pharmacy', 'clinic'].includes(query.toLowerCase()) && !type) {
       params.append("type", query.toLowerCase());
    } else {
       params.append("query", query); // Pass standard text query if we had full text search
    }
  }
  if (type) params.append("type", type);
  if (minRating) params.append("minRating", minRating);

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const url = `${baseUrl}/api/facilities?${params.toString()}`;

  let facilities = [];
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      facilities = data.data || [];
    }
  } catch (error) {
    console.error("Error fetching facilities:", error);
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header & Search Bar */}
        <div className="mb-10 text-center sm:text-left">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-6">
            Find Care
          </h1>
          <SearchBar />
        </div>

        {/* Active Filters Display */}
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Showing results for:
          </span>
          {query && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
              Keyword: {query}
            </span>
          )}
          {lat && lng && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
              Near Your Location
            </span>
          )}
          {!query && !(lat && lng) && (
            <span className="text-sm text-gray-600 dark:text-gray-300">All Facilities</span>
          )}
        </div>

        {/* Main Content Layout */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          
          {/* Sidebar / Filters */}
          <div className="lg:col-span-3 hidden lg:block">
            <FilterPanel />
          </div>

          {/* Results Grid */}
          <div className="lg:col-span-9">
            {facilities.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {facilities.map((facility: any) => (
                  <FacilityCard key={facility._id} facility={facility} />
                ))}
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-12 text-center shadow-sm">
                <div className="mx-auto bg-gray-100 dark:bg-gray-800 w-16 h-16 flex items-center justify-center rounded-full mb-4">
                  <Stethoscope className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  No facilities found
                </h3>
                <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
                  We couldn't find any medical facilities matching your current location or search criteria. Try expanding your search area or removing some filters.
                </p>
                <Link 
                  href="/search"
                  className="inline-flex items-center justify-center px-6 py-2.5 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                >
                  Clear All Filters
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
