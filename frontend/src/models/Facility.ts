import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IFacility extends Document {
  name: string;
  type: 'hospital' | 'clinic' | 'pharmacy';
  address: string;
  city: string;
  state: string;
  zipCode: string;
  location: {
    type: string;
    coordinates: number[];
  };
  contactNumber: string;
  specialties?: string[];
  averageRating: number;
  reviewCount: number;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FacilitySchema = new Schema<IFacility>(
  {
    name: {
      type: String,
      required: [true, 'Please provide a facility name'],
    },
    type: {
      type: String,
      enum: ['hospital', 'clinic', 'pharmacy'],
      required: [true, 'Please provide a facility type'],
    },
    address: {
      type: String,
      required: [true, 'Please provide an address'],
    },
    city: {
      type: String,
      required: [true, 'Please provide a city'],
    },
    state: {
      type: String,
      required: [true, 'Please provide a state'],
    },
    zipCode: {
      type: String,
      required: [true, 'Please provide a zip code'],
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    contactNumber: {
      type: String,
      required: true,
    },
    specialties: {
      type: [String],
      default: [],
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Add the 2dsphere index for geospatial queries
FacilitySchema.index({ location: '2dsphere' });

const Facility: Model<IFacility> = mongoose.models.Facility || mongoose.model<IFacility>('Facility', FacilitySchema);

export default Facility;
