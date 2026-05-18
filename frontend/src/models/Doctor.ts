import mongoose, { Schema, Document } from 'mongoose';

export interface IDoctor extends Document {
  userId: mongoose.Types.ObjectId;
  facilityId: mongoose.Types.ObjectId;
  specialty: string;
  experience: number; // in years
  bio?: string;
  consultationFee: number;
  availableSlots: {
    day: string;
    time: string;
  }[];
  isVerified: boolean;
  averageRating: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const DoctorSchema = new Schema<IDoctor>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'A doctor must be linked to a user account'],
      unique: true, // A user can only have one doctor profile
    },
    facilityId: {
      type: Schema.Types.ObjectId,
      ref: 'Facility',
      required: [true, 'A doctor must be linked to a facility'],
    },
    specialty: {
      type: String,
      required: [true, 'Please provide a specialty'],
    },
    experience: {
      type: Number,
      required: [true, 'Please provide years of experience'],
    },
    bio: {
      type: String,
    },
    consultationFee: {
      type: Number,
      required: [true, 'Please provide a consultation fee'],
    },
    availableSlots: [
      {
        day: { type: String, required: true },
        time: { type: String, required: true },
      },
    ],
    isVerified: {
      type: Boolean,
      default: false,
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const Doctor = mongoose.models.Doctor || mongoose.model<IDoctor>('Doctor', DoctorSchema);

export default Doctor;
