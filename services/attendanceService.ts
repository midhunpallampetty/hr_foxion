import { connectToDatabase } from "@/lib/mongodb";
import { Employee } from "@/models/Employee";
import { Office } from "@/models/Office";
import { Attendance } from "@/models/Attendance";
import { calculateHaversineDistance } from "@/lib/geo";
import { recalculatePeriod } from "./salaryService";
import mongoose from "mongoose";

export async function markAttendance(
  userId: string,
  latitude: number,
  longitude: number,
  accuracy: number
) {
  await connectToDatabase();

  // 1. Retrieve Employee
  const employee = await Employee.findOne({
    userId: new mongoose.Types.ObjectId(userId),
  });

  if (!employee) {
    throw new Error("Employee profile not found.");
  }

  if (employee.status !== "ACTIVE") {
    throw new Error("Your employee account is currently inactive. Contact your employer.");
  }

  // 2. Retrieve Assigned Office
  const office = await Office.findById(employee.officeId);
  if (!office) {
    throw new Error("Assigned office location not found.");
  }

  // 3. Verify employer integrity
  if (office.employerId.toString() !== employee.employerId.toString()) {
    throw new Error("Office assignment integrity mismatch.");
  }

  // 4. Calculate Distance
  const distanceMeters = calculateHaversineDistance(
    latitude,
    longitude,
    office.latitude,
    office.longitude
  );

  const allowedRadius = office.radiusMeters || 20;

  // 5. Enforce Distance Threshold
  if (distanceMeters > allowedRadius) {
    throw new Error(
      `You are outside the office attendance area. Current distance: ${Math.round(distanceMeters)}m from office. Allowed radius: ${allowedRadius}m.`
    );
  }

  const todayStr = new Date().toISOString().split("T")[0];

  // 6. Check Duplicate Daily Attendance
  const existingAttendance = await Attendance.findOne({
    employeeId: employee._id,
    date: todayStr,
  });

  if (existingAttendance && existingAttendance.status === "PRESENT") {
    throw new Error("Attendance already marked for today.");
  }

  // 7. Save Attendance Record
  const attendance = await Attendance.create({
    employeeId: employee._id,
    employerId: employee.employerId,
    officeId: office._id,
    date: todayStr,
    timestamp: new Date(),
    latitude: Number(latitude),
    longitude: Number(longitude),
    accuracy: Number(accuracy),
    distanceFromOffice: distanceMeters,
    status: "PRESENT",
  });

  // 8. Trigger Salary Period Recalculation
  await recalculatePeriod(employee._id.toString());

  return {
    attendance: {
      id: attendance._id.toString(),
      date: attendance.date,
      timestamp: attendance.timestamp,
      distanceFromOffice: attendance.distanceFromOffice,
      status: attendance.status,
    },
    officeName: office.name,
  };
}

export async function getAttendanceHistory(
  userId: string,
  role: "ADMIN" | "EMPLOYEE",
  filters?: { date?: string; status?: string }
) {
  await connectToDatabase();

  if (role === "EMPLOYEE") {
    const employee = await Employee.findOne({ userId: new mongoose.Types.ObjectId(userId) });
    if (!employee) return { records: [], stats: null };

    const query: any = { employeeId: employee._id };
    if (filters?.date) query.date = filters.date;
    if (filters?.status) query.status = filters.status;

    const records = await Attendance.find(query)
      .populate("officeId", "name address")
      .sort({ timestamp: -1 })
      .lean();

    const formattedRecords = records.map((r: any) => ({
      id: r._id.toString(),
      date: r.date,
      timestamp: r.timestamp,
      status: r.status,
      distanceFromOffice: r.distanceFromOffice,
      latitude: r.latitude,
      longitude: r.longitude,
      accuracy: r.accuracy,
      office: { name: r.officeId?.name || "Office", address: r.officeId?.address || "" },
    }));

    return { records: formattedRecords };
  } else {
    // EMPLOYER ADMIN View
    const query: any = { employerId: new mongoose.Types.ObjectId(userId) };
    if (filters?.date) query.date = filters.date;
    if (filters?.status) query.status = filters.status;

    const records = await Attendance.find(query)
      .populate({
        path: "employeeId",
        populate: { path: "userId", select: "name email" },
      })
      .populate("officeId", "name")
      .sort({ timestamp: -1 })
      .lean();

    const formattedRecords = records.map((r: any) => ({
      id: r._id.toString(),
      date: r.date,
      timestamp: r.timestamp,
      status: r.status,
      distanceFromOffice: r.distanceFromOffice,
      latitude: r.latitude,
      longitude: r.longitude,
      accuracy: r.accuracy,
      employee: {
        user: {
          name: r.employeeId?.userId?.name || "Employee",
          email: r.employeeId?.userId?.email || "",
        },
      },
      office: { name: r.officeId?.name || "Office" },
    }));

    // Stats
    const totalEmployees = await Employee.countDocuments({
      employerId: new mongoose.Types.ObjectId(userId),
      status: "ACTIVE",
    });

    const targetDate = filters?.date || new Date().toISOString().split("T")[0];
    const presentToday = await Attendance.countDocuments({
      employerId: new mongoose.Types.ObjectId(userId),
      date: targetDate,
      status: "PRESENT",
    });

    const absentToday = Math.max(0, totalEmployees - presentToday);
    const attendancePercentage = totalEmployees > 0 ? Math.round((presentToday / totalEmployees) * 100) : 0;

    return {
      records: formattedRecords,
      stats: {
        totalEmployees,
        presentToday,
        absentToday,
        attendancePercentage,
      },
    };
  }
}
