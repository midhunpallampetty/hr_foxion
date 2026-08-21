import { connectToDatabase } from "./mongodb";
import { User } from "@/models/User";
import { hashPassword } from "./auth";

let seedCompleted = false;

export async function ensureSeedDataInitialized() {
  if (seedCompleted) return;

  try {
    await connectToDatabase();

    const adminCount = await User.countDocuments({ role: "EMPLOYER" });
    if (adminCount > 0) {
      seedCompleted = true;
      return;
    }

    console.log("Seeding initial demo data to MongoDB Atlas...");

    // 1. Create Employer Admin
    const adminPasswordHash = await hashPassword("admin123");
    const employer = await User.create({
      name: "Acme Business Owner",
      email: "admin@company.com",
      passwordHash: adminPasswordHash,
      role: "EMPLOYER",
    });

    seedCompleted = true;
    console.log("MongoDB Atlas initial admin data seeded successfully!");
  } catch (error) {
    console.error("Auto Seed Error:", error);
  }
}
