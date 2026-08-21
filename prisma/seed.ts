import { PrismaClient, Role, EmployeeStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database with demo data...");

  // Clean existing data
  await prisma.salaryPayment.deleteMany();
  await prisma.salaryPeriod.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.office.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create Employer Admin
  const adminPasswordHash = await bcrypt.hash("admin123", 10);
  const employer = await prisma.user.create({
    data: {
      name: "Acme Corp Employer",
      email: "admin@company.com",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  console.log("Created Employer: admin@company.com / admin123");

  // 2. Create Offices
  const office1 = await prisma.office.create({
    data: {
      employerId: employer.id,
      name: "Head Office (Tech Park)",
      address: "Suite 402, Innovate Tech Park, MG Road",
      latitude: 12.971598,
      longitude: 77.594566,
      radiusMeters: 20.0,
    },
  });

  const office2 = await prisma.office.create({
    data: {
      employerId: employer.id,
      name: "Branch Office (Business Bay)",
      address: "Building B, Koramangala 5th Block",
      latitude: 12.935242,
      longitude: 77.624481,
      radiusMeters: 25.0,
    },
  });

  console.log("Created 2 Offices: Head Office & Branch Office");

  // Helper PIN Hasher
  const pin1 = await bcrypt.hash("123456", 10);
  const pin2 = await bcrypt.hash("654321", 10);
  const pin3 = await bcrypt.hash("112233", 10);

  // 3. Create Employees
  // Employee 1: Rahul Sharma
  const user1 = await prisma.user.create({
    data: {
      name: "Rahul Sharma",
      email: "emp001@company.local",
      passwordHash: await bcrypt.hash("EmpPass123!", 10),
      role: Role.EMPLOYEE,
    },
  });

  const emp1 = await prisma.employee.create({
    data: {
      userId: user1.id,
      employeeId: "EMP001",
      phone: "+91 9876543210",
      officeId: office1.id,
      monthlySalary: 30000.0,
      joiningDate: new Date("2025-01-10"),
      status: EmployeeStatus.ACTIVE,
      numericPin: pin1,
    },
  });

  // Employee 2: Priya Patel
  const user2 = await prisma.user.create({
    data: {
      name: "Priya Patel",
      email: "emp002@company.local",
      passwordHash: await bcrypt.hash("EmpPass123!", 10),
      role: Role.EMPLOYEE,
    },
  });

  const emp2 = await prisma.employee.create({
    data: {
      userId: user2.id,
      employeeId: "EMP002",
      phone: "+91 9812345678",
      officeId: office1.id,
      monthlySalary: 45000.0,
      joiningDate: new Date("2024-11-15"),
      status: EmployeeStatus.ACTIVE,
      numericPin: pin2,
    },
  });

  // Employee 3: Amit Verma
  const user3 = await prisma.user.create({
    data: {
      name: "Amit Verma",
      email: "emp003@company.local",
      passwordHash: await bcrypt.hash("EmpPass123!", 10),
      role: Role.EMPLOYEE,
    },
  });

  const emp3 = await prisma.employee.create({
    data: {
      userId: user3.id,
      employeeId: "EMP003",
      phone: "+91 9765432109",
      officeId: office2.id,
      monthlySalary: 25000.0,
      joiningDate: new Date("2025-03-01"),
      status: EmployeeStatus.ACTIVE,
      numericPin: pin3,
    },
  });

  console.log("Created 3 Employees: EMP001 (PIN: 123456), EMP002 (PIN: 654321), EMP003 (PIN: 112233)");

  // 4. Create Sample Attendance History for EMP001
  const today = new Date();
  const daysToSeed = [0, 1, 2, 3, 4, 5, 6, 7];

  for (const dayOffset of daysToSeed) {
    const d = new Date(today);
    d.setDate(d.getDate() - dayOffset);
    const dateStr = d.toISOString().split("T")[0];

    const checkInTime = new Date(d);
    checkInTime.setHours(9, 12 + dayOffset, 0);

    await prisma.attendance.create({
      data: {
        employeeId: emp1.id,
        officeId: office1.id,
        date: dateStr,
        timestamp: checkInTime,
        latitude: office1.latitude + 0.00003,
        longitude: office1.longitude - 0.00002,
        accuracy: 7.5,
        distanceFromOffice: 6.8,
        status: "PRESENT",
      },
    });
  }

  // 5. Salary Period & Initial Payment Credit
  const periodStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const periodEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  const dailySalary = 30000 / 30; // 1000/day
  const attendanceDays = daysToSeed.length; // 8 days
  const earned = dailySalary * attendanceDays; // 8000
  const credited = 5000;

  const salaryPeriod = await prisma.salaryPeriod.create({
    data: {
      employeeId: emp1.id,
      startDate: periodStart,
      endDate: periodEnd,
      monthlySalary: 30000.0,
      eligibleDays: 30,
      attendanceDays,
      earnedAmount: earned,
      creditedAmount: credited,
      remainingAmount: earned - credited,
      status: "PARTIAL",
    },
  });

  await prisma.salaryPayment.create({
    data: {
      salaryPeriodId: salaryPeriod.id,
      employeeId: emp1.id,
      amount: credited,
      creditedAt: new Date(),
      transactionReference: "TXN10293847",
      note: "Mid-month advance transfer",
    },
  });

  console.log("Seeding finished successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
