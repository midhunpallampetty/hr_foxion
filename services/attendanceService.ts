import { connectToDatabase } from "@/lib/mongodb";
import { Employee } from "@/models/Employee";
import { Office } from "@/models/Office";
import { Attendance } from "@/models/Attendance";
import { calculateHaversineDistance } from "@/lib/geo";
import { recalculatePeriod } from "./salaryService";
import mongoose from "mongoose";

export function calculateAttendanceDayType(checkInTime: Date, checkOutTime?: Date): {
  dayType: "FULL_DAY" | "HALF_DAY";
  attendanceCredit: number;
  reason: string;
} {
  const checkInHours = checkInTime.getHours();
  const checkInMinutes = checkInTime.getMinutes();
  const checkInTotalMin = checkInHours * 60 + checkInMinutes;

  // 10:10 AM cutoff (10 * 60 + 10 = 610 minutes)
  const LATE_CUTOFF_MIN = 10 * 60 + 10;
  const isLateCheckIn = checkInTotalMin > LATE_CUTOFF_MIN;

  if (checkOutTime) {
    const checkOutHours = checkOutTime.getHours();
    const checkOutMinutes = checkOutTime.getMinutes();
    const checkOutTotalMin = checkOutHours * 60 + checkOutMinutes;

    // 3:50 PM (15:50) cutoff (15 * 60 + 50 = 950 minutes)
    const EARLY_EXIT_CUTOFF_MIN = 15 * 60 + 50;
    const isEarlyExit = checkOutTotalMin < EARLY_EXIT_CUTOFF_MIN;

    if (isLateCheckIn || isEarlyExit) {
      const reasons: string[] = [];
      if (isLateCheckIn) reasons.push("Late Check-in (after 10:10 AM)");
      if (isEarlyExit) reasons.push("Early Exit (before 3:50 PM)");
      return {
        dayType: "HALF_DAY",
        attendanceCredit: 0.5,
        reason: reasons.join(" & "),
      };
    }

    return {
      dayType: "FULL_DAY",
      attendanceCredit: 1.0,
      reason: "Full Shift Completed (10 AM - 4 PM)",
    };
  }

  // Check-in only
  if (isLateCheckIn) {
    return {
      dayType: "HALF_DAY",
      attendanceCredit: 0.5,
      reason: "Late Check-in (after 10:10 AM)",
    };
  }

  return {
    dayType: "FULL_DAY",
    attendanceCredit: 1.0,
    reason: "On-time Check-in (by 10:10 AM)",
  };
}

export async function markAttendance(
  userId: string,
  latitude: number,
  longitude: number,
  accuracy: number,
  action: "checkin" | "checkout" = "checkin"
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
  const now = new Date();

  // 6. Check existing daily attendance
  const existingAttendance = await Attendance.findOne({
    employeeId: employee._id,
    date: todayStr,
  });

  if (action === "checkout") {
    if (!existingAttendance || existingAttendance.status !== "PRESENT") {
      throw new Error("You must check in first before checking out.");
    }
    if (existingAttendance.checkOutTimestamp) {
      throw new Error("You have already checked out for today.");
    }

    // Perform Check-Out
    const dayMetrics = calculateAttendanceDayType(existingAttendance.timestamp, now);
    existingAttendance.checkOutTimestamp = now;
    existingAttendance.dayType = dayMetrics.dayType;
    existingAttendance.attendanceCredit = dayMetrics.attendanceCredit;
    existingAttendance.reason = dayMetrics.reason;

    await existingAttendance.save();
    await recalculatePeriod(employee._id.toString());

    return {
      attendance: {
        id: existingAttendance._id.toString(),
        date: existingAttendance.date,
        timestamp: existingAttendance.timestamp,
        checkOutTimestamp: existingAttendance.checkOutTimestamp,
        distanceFromOffice: existingAttendance.distanceFromOffice,
        status: existingAttendance.status,
        dayType: existingAttendance.dayType,
        attendanceCredit: existingAttendance.attendanceCredit,
        reason: existingAttendance.reason,
      },
      officeName: office.name,
      actionType: "CHECK_OUT",
    };
  }

  // Default: Check-in action
  if (existingAttendance && existingAttendance.status === "PRESENT") {
    throw new Error("Check-in already marked for today. You can check out when leaving office.");
  }

  const dayMetrics = calculateAttendanceDayType(now);

  const attendance = await Attendance.create({
    employeeId: employee._id,
    employerId: employee.employerId,
    officeId: office._id,
    date: todayStr,
    timestamp: now,
    latitude: Number(latitude),
    longitude: Number(longitude),
    accuracy: Number(accuracy),
    distanceFromOffice: distanceMeters,
    status: "PRESENT",
    dayType: dayMetrics.dayType,
    attendanceCredit: dayMetrics.attendanceCredit,
    reason: dayMetrics.reason,
  });

  // 8. Trigger Salary Period Recalculation
  await recalculatePeriod(employee._id.toString());

  return {
    attendance: {
      id: attendance._id.toString(),
      date: attendance.date,
      timestamp: attendance.timestamp,
      checkOutTimestamp: attendance.checkOutTimestamp,
      distanceFromOffice: attendance.distanceFromOffice,
      status: attendance.status,
      dayType: attendance.dayType,
      attendanceCredit: attendance.attendanceCredit,
      reason: attendance.reason,
    },
    officeName: office.name,
    actionType: "CHECK_IN",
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
      checkOutTimestamp: r.checkOutTimestamp,
      status: r.status,
      dayType: r.dayType || "FULL_DAY",
      attendanceCredit: r.attendanceCredit !== undefined ? r.attendanceCredit : 1.0,
      reason: r.reason || "",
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
      checkOutTimestamp: r.checkOutTimestamp,
      status: r.status,
      dayType: r.dayType || "FULL_DAY",
      attendanceCredit: r.attendanceCredit !== undefined ? r.attendanceCredit : 1.0,
      reason: r.reason || "",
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
    const presentRecords = await Attendance.find({
      employerId: new mongoose.Types.ObjectId(userId),
      date: targetDate,
      status: "PRESENT",
    }).lean();

    const presentToday = presentRecords.length;
    const fullDaysToday = presentRecords.filter((r: any) => r.dayType !== "HALF_DAY").length;
    const halfDaysToday = presentRecords.filter((r: any) => r.dayType === "HALF_DAY").length;
    const absentToday = Math.max(0, totalEmployees - presentToday);
    const attendancePercentage = totalEmployees > 0 ? Math.round((presentToday / totalEmployees) * 100) : 0;

    return {
      records: formattedRecords,
      stats: {
        totalEmployees,
        presentToday,
        fullDaysToday,
        halfDaysToday,
        absentToday,
        attendancePercentage,
      },
    };
  }
}
