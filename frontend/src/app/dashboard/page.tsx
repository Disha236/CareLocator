import { redirect } from "next/navigation";
import Link from "next/link";
import { Calendar, Clock, MapPin, Building2, User, ChevronRight } from "lucide-react";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import DoctorSchema from "@/models/Doctor";
import FacilitySchema from "@/models/Facility";
import UserSchema from "@/models/User";
import CancelButton from "@/components/CancelButton";
import ReviewForm from "@/components/ReviewForm";

async function getUserAppointments(userId: string) {
  try {
    await connectDB();
    
    // Fetch appointments for this patient
    // Deep populate to get the Doctor's name (via User) and Facility details
    const appointments = await Appointment.find({ patientId: userId })
      .populate({
        path: 'doctorId',
        model: DoctorSchema,
        populate: { path: 'userId', model: UserSchema, select: 'name' }
      })
      .populate({
        path: 'facilityId',
        model: FacilitySchema,
        select: 'name address city state'
      })
      .sort({ createdAt: -1 }) // Newest bookings first
      .lean();

    return appointments;
  } catch (error) {
    console.error("Error fetching appointments:", error);
    return [];
  }
}

export default async function DashboardPage() {
  const session = await auth();
  
  if (!session || !session.user) {
    redirect("/login");
  }

  const appointments = await getUserAppointments(session.user.id as string);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
            My Dashboard
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Welcome back, {session.user.name}. Manage your healthcare appointments below.
          </p>
        </div>

        {/* Appointments List */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/20 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Upcoming Visits
            </h2>
            <Link 
              href="/search"
              className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Book New +
            </Link>
          </div>

          {appointments.length > 0 ? (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {appointments.map((apt: any) => (
                <div key={apt._id.toString()} className="p-6 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    
                    {/* Info Section */}
                    <div className="flex-grow space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide ${
                          apt.status === "confirmed" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                          apt.status === "cancelled" ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" :
                          "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                        }`}>
                          {apt.status}
                        </span>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                          Dr. {apt.doctorId?.userId?.name || "Unknown"}
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span>{apt.date}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span>{apt.time}</span>
                        </div>
                        <div className="flex items-center gap-2 sm:col-span-2">
                          <Building2 className="w-4 h-4 text-gray-400" />
                          <span>
                            {apt.facilityId?.name} ({apt.facilityId?.city}, {apt.facilityId?.state})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions Section */}
                    <div className="flex items-center gap-4 md:flex-col md:items-end border-t border-gray-100 dark:border-gray-800 pt-4 md:pt-0 md:border-0 md:pl-6">
                      <Link 
                        href={`/doctors/${apt.doctorId?._id}`}
                        className="flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        <User className="w-4 h-4" />
                        View Profile
                      </Link>
                      
                      {apt.status !== "cancelled" && (
                        <CancelButton appointmentId={apt._id.toString()} />
                      )}
                    </div>
                  </div>
                  
                  {/* Review Section for Confirmed Appointments */}
                  {apt.status === "confirmed" && (
                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                      <ReviewForm 
                        targetId={apt.doctorId?._id.toString()} 
                        targetModel="Doctor" 
                        appointmentId={apt._id.toString()} 
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-blue-500 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                No upcoming appointments
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">
                You haven't booked any medical visits yet. Find quality care near you and schedule your first appointment.
              </p>
              <Link 
                href="/search"
                className="inline-flex items-center justify-center px-6 py-2.5 border border-transparent text-sm font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
              >
                Find a Doctor
              </Link>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
