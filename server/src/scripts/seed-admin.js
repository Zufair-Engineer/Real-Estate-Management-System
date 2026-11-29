import "dotenv/config";
import dns from "dns";
import mongoose from "mongoose";
import User from "../models/user.model.js";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const fullName = process.env.ADMIN_NAME?.trim() || "Zufair Shafique";

if (!process.env.MONGODB_URI || !email || !password) {
  throw new Error(
    "MONGODB_URI, ADMIN_EMAIL, and ADMIN_PASSWORD must be configured before seeding an admin"
  );
}

if (password.length < 12) {
  throw new Error("ADMIN_PASSWORD must be at least 12 characters long");
}

try {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
  await mongoose.connect(process.env.MONGODB_URI);

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    if (existingUser.role !== "admin") {
      throw new Error(
        "The configured admin email already belongs to a non-admin account"
      );
    }
    existingUser.fullName = fullName;
    existingUser.password = password;
    existingUser.isActive = true;
    existingUser.approvalStatus = "approved";
    await existingUser.save();
    console.info(`Admin account ${email} credentials updated.`);
  } else {
    await User.create({
      fullName,
      email,
      password,
      role: "admin",
      approvalStatus: "approved",
      isActive: true,
      isVerified: true,
    });
    console.info(`Admin account ${email} created.`);
  }
} finally {
  await mongoose.disconnect();
}
