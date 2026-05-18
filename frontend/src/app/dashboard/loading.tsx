import { Calendar } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Skeleton */}
        <div className="mb-8 animate-pulse">
          <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded w-64 mb-4"></div>
          <div className="h-5 bg-gray-100 dark:bg-gray-800 rounded w-96"></div>
        </div>

        {/* Appointments List Skeleton */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden animate-pulse">
          
          <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/20 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-300 dark:text-gray-600" />
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
            </div>
            <div className="h-5 bg-blue-100 dark:bg-blue-900/30 rounded w-24"></div>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  
                  {/* Info Section Skeleton */}
                  <div className="flex-grow space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-full w-20"></div>
                      <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-48"></div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4">
                      <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-32"></div>
                      <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-24"></div>
                      <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-64 sm:col-span-2"></div>
                    </div>
                  </div>

                  {/* Actions Section Skeleton */}
                  <div className="flex items-center gap-4 md:flex-col md:items-end border-t border-gray-100 dark:border-gray-800 pt-4 md:pt-0 md:border-0 md:pl-6">
                    <div className="h-4 bg-blue-100 dark:bg-blue-900/30 rounded w-24"></div>
                    <div className="h-4 bg-red-100 dark:bg-red-900/30 rounded w-20"></div>
                  </div>

                </div>
              </div>
            ))}
          </div>
          
        </div>
      </div>
    </div>
  );
}
