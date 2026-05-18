"use client";

import Link from "next/link";
import { Building2, Pill, Activity, MapPin, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { IFacility } from "@/models/Facility";

// Use a simplified type or the Mongoose document type
interface FacilityCardProps {
  facility: {
    _id: string;
    name: string;
    type: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    specialties?: string[];
  };
}

const FacilityCard = ({ facility }: FacilityCardProps) => {
  // Determine icon and color based on type
  const getIcon = () => {
    switch (facility.type) {
      case "pharmacy":
        return <Pill className="w-6 h-6 text-emerald-500" />;
      case "hospital":
        return <Building2 className="w-6 h-6 text-blue-500" />;
      case "clinic":
        return <Activity className="w-6 h-6 text-purple-500" />;
      default:
        return <Building2 className="w-6 h-6 text-gray-500" />;
    }
  };

  const getBadgeColor = () => {
    switch (facility.type) {
      case "pharmacy":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
      case "hospital":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
      case "clinic":
        return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400";
    }
  };

  return (
    <motion.div 
      whileHover={{ y: -6, boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 shadow-sm group"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl group-hover:scale-105 transition-transform">
            {getIcon()}
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
              {facility.name}
            </h3>
            <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getBadgeColor()}`}>
              {facility.type}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-2">
        <div className="flex items-start text-sm text-gray-600 dark:text-gray-400">
          <MapPin className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
          <span>
            {facility.address}<br />
            {facility.city}, {facility.state} {facility.zipCode}
          </span>
        </div>
      </div>

      {facility.specialties && facility.specialties.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {facility.specialties.slice(0, 3).map((specialty, idx) => (
            <span key={idx} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-md">
              {specialty}
            </span>
          ))}
          {facility.specialties.length > 3 && (
            <span className="text-xs text-gray-500">+{facility.specialties.length - 3} more</span>
          )}
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-end">
        <Link 
          href={`/facilities/${facility._id}`}
          className="inline-flex items-center text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 group-hover:underline"
        >
          View Details
          <ChevronRight className="w-4 h-4 ml-1" />
        </Link>
      </div>
    </motion.div>
  );
};

export default FacilityCard;
