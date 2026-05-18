"use server";

import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export async function registerUser(formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const role = formData.get("role") as string;

    if (!name || !email || !password || !role) {
      return { error: "Please fill in all fields." };
    }

    if (!['patient', 'doctor', 'admin'].includes(role)) {
      return { error: "Invalid role selected." };
    }

    await connectDB();

    // Check if the user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return { error: "A user with this email already exists." };
    }

    // Hash the password with 10 salt rounds
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create the new user
    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
    });

    await newUser.save();

    return { success: "Registration successful! You can now log in." };
  } catch (error: any) {
    console.error("Registration error:", error);
    return { error: "Something went wrong during registration." };
  }
}
