import { connectToDatabase } from "./mongodb";
import { User } from "@/models/User";
import { Office } from "@/models/Office";
import { Employee } from "@/models/Employee";
import { Attendance } from "@/models/Attendance";
import { SalaryPeriod } from "@/models/SalaryPeriod";
import { SalaryPayment } from "@/models/SalaryPayment";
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

    // 2. Create Offices with GeoJSON Point location [longitude, latitude]
    const office1 = await Office.create({
      employerId: employer._id,
      name: "Head Office (Tech Park)",
      address: "Suite 402, Innovate Tech Park, MG Road",
      latitude: 12.971598,
      longitude: 77.594566,
      radiusMeters: 20,
      location: {
        type: "Point",
        coordinates: [77.594566, 12.971598], // [longitude, latitude]
      },
    });

    const office2 = await Office.create({
      employerId: employer._id,
      name: "Branch Office (Business Bay)",
      address: "Building B, Koramangala 5th Block",
      latitude: 12.935242,
      longitude: 77.624481,
      radiusMeters: 25,
      location: {
        type: "Point",
        coordinates: [77.624481, 12.935242],
      },
    });

    // 3. Create Employees with 6-digit numeric PINs
    const pin1 = await hashPassword("123456");
    const pin2 = await hashPassword("654321");
    const pin3 = await hashPassword("112233");
    const empUserPassword = await hashPassword("EmpPass123!");

    // Employee 1: Rahul Sharma (EMP001)
    const u1 = await User.create({
      name: "Rahul Sharma",
      email: "emp001@company.local",
      passwordHash: empUserPassword,
      role: "EMPLOYEE",
    });

    const emp1 = await Employee.create({
      userId: u1._id,
      employerId: employer._id,
      employeeId: "EMP001",
      phone: "+91 9876543210",
      officeId: office1._id,
      monthlySalary: 30000,
      joiningDate: new Date("2025-01-10"),
      status: "ACTIVE",
      numericPin: pin1,
    });

    // Employee 2: Priya Patel (EMP002)
    const u2 = await User.create({
      name: "Priya Patel",
      email: "emp002@company.local",
      passwordHash: empUserPassword,
      role: "EMPLOYEE",
    });

    await Employee.create({
      userId: u2._id,
      employerId: employer._id,
      employeeId: "EMP002",
      phone: "+91 9812345678",
      officeId: office1._id,
      monthlySalary: 45000,
      joiningDate: new Date("2024-11-15"),
      status: "ACTIVE",
      numericPin: pin2,
    });

    // Employee 3: Amit Verma (EMP003)
    const u3 = await User.create({
      name: "Amit Verma",
      email: "emp003@company.local",
      passwordHash: empUserPassword,
      role: "EMPLOYEE",
    });

    await Employee.create({
      userId: u3._id,
      employerId: employer._id,
      employeeId: "EMP003",
      phone: "+91 9765432109",
      officeId: office2._id,
      monthlySalary: 25000,
      joiningDate: new Date("2025-03-01"),
      status: "ACTIVE",
      numericPin: pin3,
    });

    // 4. Sample Attendance History for EMP001
    const today = new Date();
    const daysToSeed = [0, 1, 2, 3, 4, 5, 6, 7];

    for (const dayOffset of daysToSeed) {
      const d = new Date(today);
      d.setDate(d.getDate() - dayOffset);
      const dateStr = d.toISOString().split("T")[0];

      const checkInTime = new Date(d);
      checkInTime.setHours(9, 15 + dayOffset, 0);

      await Attendance.create({
        employeeId: emp1._id,
        employerId: employer._id,
        officeId: office1._id,
        date: dateStr,
        timestamp: checkInTime,
        latitude: office1.latitude + 0.00003,
        longitude: office1.longitude - 0.00002,
        accuracy: 6.5,
        distanceFromOffice: 6.2,
        status: "PRESENT",
      });
    }

    // 5. Salary Period & Initial Credit Payment for EMP001
    const periodStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const periodEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const salaryPeriod = await SalaryPeriod.create({
      employeeId: emp1._id,
      employerId: employer._id,
      startDate: periodStart,
      endDate: periodEnd,
      monthlySalary: 30000,
      eligibleDays: 30,
      attendanceDays: 8,
      earnedAmount: 8000,
      creditedAmount: 5000,
      remainingAmount: 3000,
      status: "PARTIAL",
    });

    await SalaryPayment.create({
      employeeId: emp1._id,
      employerId: employer._id,
      salaryPeriodId: salaryPeriod._id,
      amount: 5000,
      creditedAt: new Date(),
      transactionReference: "TXN10293847",
      note: "Mid-month advance credit",
    });

    seedCompleted = true;
    console.log("MongoDB Atlas demo data seeded successfully!");
  } catch (error) {
    console.error("Auto Seed Error:", error);
  }
}
