import mongoose from 'mongoose';

// Manually define the schema here to avoid Next.js alias/compilation issues when running standalone
const FacilitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['hospital', 'clinic', 'pharmacy'], required: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zipCode: { type: String, required: true },
  location: {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: { type: [Number], required: true }, // [longitude, latitude]
  },
  contactNumber: { type: String, required: true },
  specialties: [{ type: String }],
});

// Important: Add the geospatial index
FacilitySchema.index({ location: '2dsphere' });

const Facility = mongoose.models.Facility || mongoose.model('Facility', FacilitySchema);

const sampleFacilities = [
  {
    name: "Mount Sinai Hospital",
    type: "hospital",
    address: "1 Gustave L. Levy Pl",
    city: "New York",
    state: "NY",
    zipCode: "10029",
    location: {
      type: "Point",
      coordinates: [-73.9531, 40.7896] // [longitude, latitude]
    },
    contactNumber: "212-241-6500",
    specialties: ["Cardiology", "Neurology", "Oncology"]
  },
  {
    name: "Bellevue Hospital Center",
    type: "hospital",
    address: "462 1st Ave.",
    city: "New York",
    state: "NY",
    zipCode: "10016",
    location: {
      type: "Point",
      coordinates: [-73.9740, 40.7396]
    },
    contactNumber: "212-562-4141",
    specialties: ["Emergency Medicine", "Psychiatry"]
  },
  {
    name: "CityMD Urgent Care - Midtown East",
    type: "clinic",
    address: "944 3rd Ave",
    city: "New York",
    state: "NY",
    zipCode: "10022",
    location: {
      type: "Point",
      coordinates: [-73.9669, 40.7601]
    },
    contactNumber: "212-966-9237",
    specialties: ["Urgent Care", "General Practice"]
  },
  {
    name: "Lenox Hill Hospital",
    type: "hospital",
    address: "100 E 77th St",
    city: "New York",
    state: "NY",
    zipCode: "10075",
    location: {
      type: "Point",
      coordinates: [-73.9602, 40.7731]
    },
    contactNumber: "212-434-2000",
    specialties: ["Orthopedics", "Maternity"]
  },
  {
    name: "Green Cross Pharmacy",
    type: "pharmacy",
    address: "1234 Broadway",
    city: "New York",
    state: "NY",
    zipCode: "10001",
    location: {
      type: "Point",
      coordinates: [-73.9882, 40.7484] // Near Herald Square
    },
    contactNumber: "212-555-0199",
    specialties: ["Prescriptions", "Vaccinations"]
  }
];

async function seedDatabase() {
  if (!process.env.MONGODB_URI) {
    console.error("❌ MONGODB_URI is missing from .env.local");
    process.exit(1);
  }

  try {
    console.log("⏳ Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB.");

    console.log("⏳ Clearing existing facilities...");
    await Facility.deleteMany({});
    
    console.log("⏳ Seeding new facilities...");
    await Facility.insertMany(sampleFacilities);
    
    console.log("🎉 Successfully seeded the database with NYC facilities!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB.");
    process.exit(0);
  }
}

seedDatabase();
