import { redirect } from "next/navigation";
import Link from "next/link";
import { Calendar, Clock, MapPin, User, FileText, CheckCircle2 } from "lucide-react";
import connectDB from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import DoctorSchema from "@/models/Doctor";
import FacilitySchema from "@/models/Facility";
import UserSchema from "@/models/User";
import { auth } from "@/auth";
import AvailabilityManager from "@/components/AvailabilityManager";
import CompleteAppointmentButton from "@/components/CompleteAppointmentButton";

async function getDoctorDashboardData(userId: string) {
  try {
    await connectDB();
    
    // Find the Doctor profile linked to this user
    const doctor = await DoctorSchema.findOne({ userId }).lean();
    if (!doctor) return null;

    // Fetch confirmed appointments for this doctor
    const appointments = await Appointment.find({ doctorId: doctor._id, status: 'confirmed' })
      .populate({ path: 'patientId', select: 'name email', model: UserSchema })
      .populate({ path: 'facilityId', select: 'name city state', model: FacilitySchema })
      .sort({ date: 1, time: 1 }) // Sort by soonest
      .lean();

    return { doctor, appointments };
  } catch (error) {
    console.error("Error fetching doctor dashboard data:", error);
    return null;
  }
}

export default async function DoctorDashboardPage() {
  const session = await auth();

  // Middleware ensures they are logged in and role is "doctor"
  if (!session || session.user?.role !== "doctor") {
    redirect("/");
  }

  const data = await getDoctorDashboardData(session.user.id as string);

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-12 flex items-center justify-center">
        <div className="text-center bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Doctor Profile Missing</h2>
          <p className="text-gray-500 dark:text-gray-400">Please complete your provider setup to access the dashboard.</p>
        </div>
      </div>
    );
  }

  const { doctor, appointments } = data;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
            <span className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 p-2 rounded-xl">
              <User className="w-8 h-8" />
            </span>
            Provider Portal
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400 font-medium">
            Welcome back, Dr. {session.user.name}. Here is your schedule overview.
          </p>
        </div>

        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          
          {/* Main Content Area: Daily Schedule */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/20">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  Upcoming Confirmed Appointments
                </h2>
              </div>

              {appointments.length > 0 ? (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {appointments.map((apt: any) => (
                    <div key={apt._id.toString()} className="p-6 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        
                        {/* Info Section */}
                        <div className="flex-grow space-y-3">
                          <div className="flex items-center gap-3">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                              Confirmed
                            </span>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                              Patient: {apt.patientId?.name || "Unknown"}
                            </h3>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-sm text-gray-600 dark:text-gray-400">
                            <div className="flex items-center gap-2 font-medium text-gray-900 dark:text-gray-200">
                              <Calendar className="w-4 h-4 text-blue-500" />
                              <span>{apt.date}</span>
                            </div>
                            <div className="flex items-center gap-2 font-medium text-gray-900 dark:text-gray-200">
                              <Clock className="w-4 h-4 text-blue-500" />
                              <span>{apt.time}</span>
                            </div>
                            <div className="flex items-center gap-2 sm:col-span-2">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              <span>
                                {apt.facilityId?.name} ({apt.facilityId?.city}, {apt.facilityId?.state})
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Actions Section */}
                        <div className="flex items-center gap-4 md:flex-col md:items-end border-t border-gray-100 dark:border-gray-800 pt-4 md:pt-0 md:border-0 md:pl-6">
                          <CompleteAppointmentButton appointmentId={apt._id.toString()} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center">
                  <div className="w-16 h-16 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-green-500 dark:text-green-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                    Schedule Clear
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                    You have no upcoming confirmed appointments. Enjoy your free time!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Area: Availability Manager */}
          <div className="lg:col-span-4 mt-8 lg:mt-0">
             <AvailabilityManager initialSlots={doctor.availableSlots ? JSON.parse(JSON.stringify(doctor.availableSlots)) : []} />
          </div>

        </div>
      </div>
    </div>
  );
}
