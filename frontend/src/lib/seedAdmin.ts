import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
}, { timestamps: true });

const FacilitySchema = new mongoose.Schema({
  isApproved: { type: Boolean, default: false },
}, { strict: false }); // strict false to just update

const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Facility = mongoose.models.Facility || mongoose.model('Facility', FacilitySchema);

async function seedAdmin() {
  if (!process.env.MONGODB_URI) {
    console.error("❌ MONGODB_URI is missing");
    process.exit(1);
  }

  try {
    console.log("⏳ Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI);
    
    // 1. Create an Admin User
    const adminEmail = "admin@carelocator.com";
    let admin = await User.findOne({ email: adminEmail });
    
    if (!admin) {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      admin = await User.create({
        name: "System Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin" // Explicitly set role to admin
      });
      console.log("✅ Created mock Admin User (admin@carelocator.com / admin123)");
    } else {
      console.log("ℹ️ Admin User already exists.");
    }

    // 2. Set all existing facilities to isApproved: false so they appear in the queue
    const updateResult = await Facility.updateMany(
      { isApproved: { $exists: false } },
      { $set: { isApproved: false } }
    );
    
    console.log(`✅ Updated ${updateResult.modifiedCount} facilities to have isApproved=false.`);

    console.log("\n🎉 Admin Seeding Complete!");
    console.log("You can now log in as admin@carelocator.com and visit /dashboard/admin to approve facilities!");

  } catch (error) {
    console.error("❌ Error seeding admin:", error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seedAdmin();
