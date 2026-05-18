import { Stethoscope } from "lucide-react";

export default function SearchLoading() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Skeleton */}
        <div className="mb-10 text-center sm:text-left">
          <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded w-48 mb-6 animate-pulse"></div>
          
          {/* SearchBar Skeleton */}
          <div className="w-full max-w-4xl mx-auto sm:mx-0 h-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 animate-pulse"></div>
        </div>

        {/* Filters Skeleton */}
        <div className="mb-8 flex flex-wrap items-center gap-3 animate-pulse">
          <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-32"></div>
          <div className="h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full w-24"></div>
        </div>

        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          
          {/* Sidebar Skeleton */}
          <div className="lg:col-span-3 hidden lg:block">
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 h-[400px] animate-pulse"></div>
          </div>

          {/* Results Grid Skeleton */}
          <div className="lg:col-span-9">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 shadow-sm h-64 flex flex-col animate-pulse">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-3/4"></div>
                    <div className="h-6 w-16 bg-blue-100 dark:bg-blue-900/30 rounded-full"></div>
                  </div>
                  <div className="space-y-3 mb-6">
                    <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-2/3"></div>
                  </div>
                  <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-800">
                    <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded w-full"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
