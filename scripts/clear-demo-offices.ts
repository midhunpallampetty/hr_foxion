import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { Office } from "../models/Office";

async function clearDemoOffices() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI missing from environment.");
    process.exit(1);
  }

  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(uri);

  const officeRes = await Office.deleteMany({});
  console.log(`Deleted ${officeRes.deletedCount} Office location records.`);

  console.log("Demo office locations cleanup complete!");
  await mongoose.disconnect();
}

clearDemoOffices().catch((err) => {
  console.error("Error clearing demo offices:", err);
  process.exit(1);
});
