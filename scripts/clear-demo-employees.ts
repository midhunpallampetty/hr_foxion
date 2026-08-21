import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { User } from "../models/User";
import { Employee } from "../models/Employee";
import { Attendance } from "../models/Attendance";
import { SalaryPeriod } from "../models/SalaryPeriod";
import { SalaryPayment } from "../models/SalaryPayment";

async function clearDemoEmployees() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI missing from environment.");
    process.exit(1);
  }

  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(uri);

  // Find all employees or demo employees (EMP001, EMP002, EMP003, or emails ending in company.local, or all EMPLOYEE role users)
  const demoUsers = await User.find({
    $or: [
      { role: "EMPLOYEE" },
      { email: { $regex: /@company\.local$/i } }
    ]
  });

  const demoUserIds = demoUsers.map((u) => u._id);
  console.log(`Found ${demoUserIds.length} demo employee User accounts.`);

  const employees = await Employee.find({
    $or: [
      { userId: { $in: demoUserIds } },
      { employeeId: { $in: ["EMP001", "EMP002", "EMP003"] } }
    ]
  });

  const employeeDbIds = employees.map((e) => e._id);
  console.log(`Found ${employeeDbIds.length} Employee documents.`);

  // Delete Attendance
  const attRes = await Attendance.deleteMany({ employeeId: { $in: employeeDbIds } });
  console.log(`Deleted ${attRes.deletedCount} Attendance records.`);

  // Delete SalaryPayments
  const payRes = await SalaryPayment.deleteMany({ employeeId: { $in: employeeDbIds } });
  console.log(`Deleted ${payRes.deletedCount} SalaryPayment records.`);

  // Delete SalaryPeriods
  const perRes = await SalaryPeriod.deleteMany({ employeeId: { $in: employeeDbIds } });
  console.log(`Deleted ${perRes.deletedCount} SalaryPeriod records.`);

  // Delete Employee docs
  const empRes = await Employee.deleteMany({ _id: { $in: employeeDbIds } });
  console.log(`Deleted ${empRes.deletedCount} Employee records.`);

  // Delete User docs for employees
  const userRes = await User.deleteMany({ _id: { $in: demoUserIds } });
  console.log(`Deleted ${userRes.deletedCount} User employee accounts.`);

  console.log("Demo employees cleanup complete!");
  await mongoose.disconnect();
}

clearDemoEmployees().catch((err) => {
  console.error("Error clearing demo employees:", err);
  process.exit(1);
});
