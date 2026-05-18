import { notFound } from "next/navigation";
import Link from "next/link";
import { MapPin, Phone, Building2, User, ChevronRight } from "lucide-react";
import connectDB from "@/lib/mongodb";
import Facility from "@/models/Facility";
import Doctor from "@/models/Doctor";
import UserSchema from "@/models/User"; // Import to ensure it's registered for populate
import ReviewSchema from "@/models/Review";
import ReviewCard from "@/components/ReviewCard";
import { Star } from "lucide-react";

// Next.js 15 params are Promises
type Params = Promise<{ id: string }>;

async function getFacilityData(id: string) {
  try {
    await connectDB();
    // Register User schema if not already
    // (Ensure Mongoose knows about User for the upcoming Doctor populate)
    
    const facility = await Facility.findById(id).lean();
    if (!facility) return null;

    // Fetch doctors working at this facility and populate their user names
    const doctors = await Doctor.find({ facilityId: id })
      .populate({ path: 'userId', select: 'name', model: UserSchema })
      .lean();

    const reviews = await ReviewSchema.find({ targetId: id, targetModel: 'Facility' })
      .populate({ path: 'userId', select: 'name', model: UserSchema })
      .sort({ createdAt: -1 })
      .lean();

    return { facility, doctors, reviews };
  } catch (error) {
    console.error("Error fetching facility data:", error);
    return null;
  }
}

export async function generateMetadata({ params }: { params: Params }) {
  const resolvedParams = await params;
  const data = await getFacilityData(resolvedParams.id);
  
  if (!data || !data.facility) {
    return { title: 'Facility Not Found | CareLocator' };
  }

  const facility = data.facility;

  return {
    title: `${facility.name} | CareLocator`,
    description: `Book appointments at ${facility.name} in ${facility.city}, ${facility.state}. View verified patient reviews and available doctors.`,
  };
}

export default async function FacilityProfilePage({ params }: { params: Params }) {
  const resolvedParams = await params;
  const data = await getFacilityData(resolvedParams.id);

  if (!data) {
    notFound();
  }

  const { facility, doctors, reviews } = data;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <nav className="flex text-sm text-gray-500 dark:text-gray-400 mb-8">
          <Link href="/search" className="hover:text-blue-600 dark:hover:text-blue-400">Search</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-900 dark:text-gray-200 font-medium">{facility.name}</span>
        </nav>

        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          
          {/* Main Content Area */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Header Section */}
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-8 shadow-sm">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-2xl text-blue-600 dark:text-blue-400">
                  <Building2 className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
                    {facility.name}
                  </h1>
                  <span className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 rounded-full text-xs font-semibold uppercase tracking-wider">
                    {facility.type}
                  </span>
                  {facility.reviewCount > 0 && (
                    <div className="flex items-center gap-1.5 mt-3">
                      <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-bold text-gray-900 dark:text-white">{facility.averageRating}</span>
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">({facility.reviewCount} reviews)</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Specialties */}
            {facility.specialties && facility.specialties.length > 0 && (
              <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-8 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Medical Specialties</h2>
                <div className="flex flex-wrap gap-2">
                  {facility.specialties.map((spec: string, idx: number) => (
                    <span key={idx} className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 dark:border-gray-700">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Doctors List */}
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-8 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Our Doctors</h2>
              
              {doctors.length > 0 ? (
                <div className="space-y-4">
                  {doctors.map((doc: any) => (
                    <div key={doc._id.toString()} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-blue-200 dark:hover:border-blue-800 transition-colors bg-gray-50/50 dark:bg-gray-900/50 group">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
                          <User className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                            Dr. {doc.userId?.name || "Unknown"}
                          </h3>
                          <p className="text-sm text-blue-600 dark:text-blue-400">{doc.specialty}</p>
                        </div>
                      </div>
                      <Link 
                        href={`/doctors/${doc._id}`}
                        className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 bg-white dark:bg-gray-800 rounded-full shadow-sm group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 border border-dashed border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                  <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="w-8 h-8 text-blue-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                    No Doctors Listed
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-6">
                    There are no providers currently associated with this facility.
                  </p>
                </div>
              )}
            </div>

            {/* Reviews */}
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-8 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-400" />
                Patient Reviews
              </h2>
              
              {reviews && reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review: any) => (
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
                    This facility hasn't received any patient feedback yet.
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
                <div className="flex items-start gap-4">
                  <div className="mt-1 bg-gray-100 dark:bg-gray-800 p-2 rounded-lg text-gray-600 dark:text-gray-400">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Location</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                      {facility.address}<br />
                      {facility.city}, {facility.state} {facility.zipCode}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="mt-1 bg-gray-100 dark:bg-gray-800 p-2 rounded-lg text-gray-600 dark:text-gray-400">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Contact</h4>
                    <p className="text-sm text-blue-600 dark:text-blue-400 mt-1 font-medium">
                      {facility.contactNumber}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95">
                  Get Directions
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
