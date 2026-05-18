import { notFound } from "next/navigation";
import Link from "next/link";
import { User, Calendar, DollarSign, Clock, MapPin, CheckCircle2, ShieldCheck } from "lucide-react";
import connectDB from "@/lib/mongodb";
import Doctor from "@/models/Doctor";
import UserSchema from "@/models/User";
import FacilitySchema from "@/models/Facility";
import BookingModal from "@/components/BookingModal";
import ReviewSchema from "@/models/Review";
import ReviewCard from "@/components/ReviewCard";
import { Building2, Star } from "lucide-react";
// Next.js 15 params are Promises
type Params = Promise<{ id: string }>;

async function getDoctorData(id: string) {
  try {
    await connectDB();
    
    // Fetch doctor and populate their user account and facility details
    const doctor = await Doctor.findById(id)
      .populate({ path: 'userId', select: 'name email', model: UserSchema })
      .populate({ path: 'facilityId', select: 'name address city state zipCode', model: FacilitySchema })
      .lean();

    const reviews = await ReviewSchema.find({ targetId: id, targetModel: 'Doctor' })
      .populate({ path: 'userId', select: 'name', model: UserSchema })
      .sort({ createdAt: -1 })
      .lean();

    return { ...doctor, reviews };
  } catch (error) {
    console.error("Error fetching doctor data:", error);
    return null;
  }
}

export async function generateMetadata({ params }: { params: Params }) {
  const resolvedParams = await params;
  const doctor: any = await getDoctorData(resolvedParams.id);
  
  if (!doctor) {
    return { title: 'Provider Not Found | CareLocator' };
  }

  const facilityName = doctor.facilityId?.name || 'CareLocator';
  const doctorName = doctor.userId?.name || 'Doctor';

  return {
    title: `Book Dr. ${doctorName} at ${facilityName} | CareLocator`,
    description: `Book an appointment with Dr. ${doctorName}, ${doctor.specialty} at ${facilityName}. Read patient reviews and check availability.`,
  };
}

export default async function DoctorProfilePage({ params }: { params: Params }) {
  const resolvedParams = await params;
  const doctor: any = await getDoctorData(resolvedParams.id);

  if (!doctor) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <nav className="flex text-sm text-gray-500 dark:text-gray-400 mb-8">
          <Link href="/search" className="hover:text-blue-600 dark:hover:text-blue-400">Search</Link>
          <span className="mx-2">/</span>
          {doctor.facilityId ? (
            <>
              <Link href={`/facilities/${doctor.facilityId._id}`} className="hover:text-blue-600 dark:hover:text-blue-400">
                {doctor.facilityId.name}
              </Link>
              <span className="mx-2">/</span>
            </>
          ) : null}
          <span className="text-gray-900 dark:text-gray-200 font-medium">Dr. {doctor.userId?.name}</span>
        </nav>

        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          
          {/* Main Content Area */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Header Section */}
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-8 shadow-sm flex flex-col md:flex-row items-center md:items-start gap-8 text-center md:text-left">
              <div className="w-32 h-32 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-800 shadow-lg flex-shrink-0 relative">
                <User className="w-16 h-16 text-blue-600 dark:text-blue-400" />
                {doctor.isVerified && (
                  <div className="absolute bottom-1 right-1 bg-white dark:bg-gray-900 rounded-full p-0.5" title="Verified Provider">
                    <ShieldCheck className="w-6 h-6 text-emerald-500" />
                  </div>
                )}
              </div>
              
              <div className="flex-grow">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
                      Dr. {doctor.userId?.name || "Unknown"}
                    </h1>
                    {doctor.reviewCount > 0 && (
                      <div className="flex items-center gap-1.5 mt-2">
                        <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                        <span className="font-bold text-gray-900 dark:text-white">{doctor.averageRating}</span>
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">({doctor.reviewCount} reviews)</span>
                      </div>
                    )}
                    <p className="text-lg text-blue-600 dark:text-blue-400 font-medium mt-2">
                      {doctor.specialty}
                    </p>
                  </div>
                </div>
                
                <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-500" />
                    <span className="font-medium text-gray-900 dark:text-gray-200">{doctor.experience} Years</span> Experience
                  </div>
                  <div className="w-1 h-1 bg-gray-300 dark:bg-gray-700 rounded-full hidden md:block"></div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{doctor.facilityId?.city}, {doctor.facilityId?.state}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* About / Bio */}
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-8 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">About the Doctor</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {doctor.bio || "This provider has not added a biography yet. They are a valued member of our healthcare network."}
              </p>
            </div>

            {/* Available Slots */}
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-8 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                Available Schedule
              </h2>
              
              {doctor.availableSlots && doctor.availableSlots.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {doctor.availableSlots.map((slot: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-blue-100 dark:border-blue-900/30 bg-blue-50/50 dark:bg-blue-900/10">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                          <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">{slot.day}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{slot.time}</p>
                        </div>
                      </div>
                      <button className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                        Book
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                  <Calendar className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">No available slots listed currently.</p>
                </div>
              )}
            </div>
            
            {/* Reviews */}
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-8 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-400" />
                Patient Reviews
              </h2>
              
              {doctor.reviews && doctor.reviews.length > 0 ? (
                <div className="space-y-4">
                  {doctor.reviews.map((review: any) => (
                    <ReviewCard 
                      key={review._id.toString()}
                      reviewerName={review.userId?.name || "Anonymous"}
                      rating={review.rating}
                      comment={review.comment}
                      date={new Date(review.createdAt).toLocaleDateString()}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 border border-dashed border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                  <div className="w-16 h-16 bg-yellow-50 dark:bg-yellow-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Star className="w-8 h-8 text-yellow-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                    No reviews yet
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-6">
                    This provider hasn't received any patient feedback yet. Book an appointment and be the first to leave a review!
                  </p>
                </div>
              )}
            </div>
            
          </div>

          {/* Sticky Sidebar - Quick Info */}
          <div className="lg:col-span-4 mt-8 lg:mt-0">
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 shadow-sm sticky top-28">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Quick Info</h3>
              
              <div className="space-y-6">
                
                {/* Consultation Fee */}
                <div className="flex items-start gap-4">
                  <div className="mt-1 bg-green-50 dark:bg-green-900/20 p-2 rounded-lg text-green-600 dark:text-green-400">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Consultation Fee</h4>
                    <p className="text-xl font-bold text-gray-900 dark:text-white mt-1">
                      ${doctor.consultationFee}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Varies by insurance</p>
                  </div>
                </div>

                <div className="w-full h-px bg-gray-100 dark:bg-gray-800"></div>

                {/* Primary Location */}
                <div className="flex items-start gap-4">
                  <div className="mt-1 bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg text-blue-600 dark:text-blue-400">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Primary Practice</h4>
                    <Link href={`/facilities/${doctor.facilityId?._id}`} className="block text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline mt-1">
                      {doctor.facilityId?.name || "Unknown Facility"}
                    </Link>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                      {doctor.facilityId?.address}<br />
                      {doctor.facilityId?.city}, {doctor.facilityId?.state} {doctor.facilityId?.zipCode}
                    </p>
                  </div>
                </div>
                
              </div>

              <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                <BookingModal 
                  doctorId={doctor._id.toString()}
                  facilityId={doctor.facilityId?._id.toString()}
                  availableSlots={doctor.availableSlots ? JSON.parse(JSON.stringify(doctor.availableSlots)) : []}
                />
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
