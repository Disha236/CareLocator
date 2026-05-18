import { redirect } from "next/navigation";
import { ShieldCheck, Building2, MapPin, SearchX } from "lucide-react";
import connectDB from "@/lib/mongodb";
import Facility from "@/models/Facility";
import { auth } from "@/auth";
import ApprovalButton from "@/components/ApprovalButton";

async function getPendingFacilities() {
  try {
    await connectDB();
    const facilities = await Facility.find({ isApproved: false }).sort({ createdAt: -1 }).lean();
    return facilities;
  } catch (error) {
    console.error("Error fetching pending facilities:", error);
    return [];
  }
}

export default async function AdminDashboardPage() {
  const session = await auth();

  // Redundant check, middleware also enforces this
  if (!session || session.user?.role !== "admin") {
    redirect("/");
  }

  const facilities = await getPendingFacilities();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8 flex items-center justify-between bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
              Admin Portal
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400 font-medium">
              Facility Verification Queue
            </p>
          </div>
          <div className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 px-4 py-2 rounded-xl font-bold border border-indigo-100 dark:border-indigo-800">
            {facilities.length} Pending
          </div>
        </div>

        {/* List of Pending Facilities */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
          {facilities.length > 0 ? (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {facilities.map((facility: any) => (
                <div key={facility._id.toString()} className="p-6 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    
                    {/* Facility Info */}
                    <div className="flex items-start gap-4 flex-grow">
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl">
                        <Building2 className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                          {facility.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="px-2.5 py-0.5 bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 text-xs font-semibold uppercase tracking-wider rounded-md">
                            {facility.type}
                          </span>
                          <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {facility.city}, {facility.state}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                          Address: {facility.address}, {facility.zipCode}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Contact: {facility.contactNumber}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                      <ApprovalButton 
                        facilityId={facility._id.toString()} 
                        isApproved={facility.isApproved || false} 
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-16 text-center">
              <div className="w-20 h-20 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-10 h-10 text-green-500 dark:text-green-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                All Caught Up!
              </h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                There are no pending facility verification requests at this time. The platform is secure.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
