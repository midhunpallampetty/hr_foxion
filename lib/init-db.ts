import { connectToDatabase } from "./mongodb";
import { User } from "@/models/User";
import bcrypt from "bcryptjs";

let isInitialized = false;

export async function ensureDatabaseInitialized() {
  if (isInitialized) return;

  try {
    await connectToDatabase();
    const adminCount = await User.countDocuments({ role: "EMPLOYER" });
    if (adminCount > 0) {
      isInitialized = true;
      return;
    }

    console.log("Initializing seed employer account...");
    const adminPasswordHash = await bcrypt.hash("admin123", 10);
    await User.create({
      name: "Acme Business Owner",
      email: "admin@company.com",
      passwordHash: adminPasswordHash,
      role: "EMPLOYER",
    });

    isInitialized = true;
    console.log("Database initialized with seed data!");
  } catch (error) {
    console.error("Auto DB Init error:", error);
  }
}
