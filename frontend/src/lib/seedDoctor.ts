import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Load schemas directly to avoid Next.js alias issues in standalone execution
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
}, { timestamps: true });

const FacilitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['hospital', 'clinic', 'pharmacy'], required: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zipCode: { type: String, required: true },
  location: {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: { type: [Number], required: true },
  },
  contactNumber: { type: String, required: true },
  specialties: [{ type: String }],
});

const DoctorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  facilityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true },
  specialty: { type: String, required: true },
  experience: { type: Number, required: true },
  bio: { type: String },
  consultationFee: { type: Number, required: true },
  availableSlots: [{ day: { type: String }, time: { type: String } }],
  isVerified: { type: Boolean, default: false },
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Facility = mongoose.models.Facility || mongoose.model('Facility', FacilitySchema);
const Doctor = mongoose.models.Doctor || mongoose.model('Doctor', DoctorSchema);

async function seedDoctor() {
  if (!process.env.MONGODB_URI) {
    console.error("❌ MONGODB_URI is missing from .env.local");
    process.exit(1);
  }

  try {
    console.log("⏳ Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI);
    
    // 1. Find a facility (We'll use Mount Sinai from our previous seed)
    const facility = await Facility.findOne({ name: /Mount Sinai/i });
    if (!facility) {
      throw new Error("Could not find Mount Sinai in the DB. Did you run the facility seed script?");
    }

    // 2. Create a mock doctor user account
    const doctorEmail = "dr.smith@example.com";
    let user = await User.findOne({ email: doctorEmail });
    
    if (!user) {
      const hashedPassword = await bcrypt.hash("password123", 10);
      user = await User.create({
        name: "John Smith",
        email: doctorEmail,
        password: hashedPassword,
        role: "doctor"
      });
      console.log("✅ Created mock Doctor User account.");
    }

    // 3. Create the doctor profile
    let doctor = await Doctor.findOne({ userId: user._id });
    if (!doctor) {
      doctor = await Doctor.create({
        userId: user._id,
        facilityId: facility._id,
        specialty: "Cardiology",
        experience: 15,
        bio: "Dr. John Smith is a board-certified cardiologist with over 15 years of experience treating complex heart conditions. He completed his residency at Johns Hopkins and is passionate about preventative care.",
        consultationFee: 150,
        availableSlots: [
          { day: "Monday", time: "09:00 AM" },
          { day: "Monday", time: "10:30 AM" },
          { day: "Wednesday", time: "02:00 PM" },
          { day: "Friday", time: "11:00 AM" }
        ],
        isVerified: true
      });
      console.log("✅ Created mock Doctor Profile.");
    } else {
      console.log("ℹ️ Doctor Profile already exists.");
    }

    console.log("\n🎉 Seeding Complete!");
    console.log("You can now test the booking flow!");
    console.log(`Facility: ${facility.name}`);
    console.log(`Doctor: Dr. ${user.name}`);
    console.log("-----------------------------------------");

  } catch (error) {
    console.error("❌ Error seeding doctor:", error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seedDoctor();
