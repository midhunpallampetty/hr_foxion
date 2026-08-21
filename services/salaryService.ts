import { connectToDatabase } from "@/lib/mongodb";
import { Employee } from "@/models/Employee";
import { Attendance } from "@/models/Attendance";
import { SalaryPeriod } from "@/models/SalaryPeriod";
import { SalaryPayment } from "@/models/SalaryPayment";
import { calculateEarnedSalary } from "@/lib/salary";
import mongoose from "mongoose";

export async function getCurrentSalaryPeriod(employeeDbId: string) {
  await connectToDatabase();

  const empObjId = new mongoose.Types.ObjectId(employeeDbId);
  const employee = await Employee.findById(empObjId);
  if (!employee) throw new Error("Employee not found.");

  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  let period = await SalaryPeriod.findOne({
    employeeId: empObjId,
  }).sort({ startDate: -1 });

  if (!period) {
    period = await SalaryPeriod.create({
      employeeId: empObjId,
      employerId: employee.employerId,
      startDate,
      endDate,
      monthlySalary: employee.monthlySalary,
      eligibleDays: 30,
      attendanceDays: 0,
      earnedAmount: 0,
      creditedAmount: 0,
      remainingAmount: 0,
      status: "PENDING",
    });
  }

  return period;
}

export async function recalculatePeriod(employeeDbId: string) {
  await connectToDatabase();

  const period = await getCurrentSalaryPeriod(employeeDbId);
  const empObjId = new mongoose.Types.ObjectId(employeeDbId);

  // Count present attendance records within current period
  const attendanceRecords = await Attendance.find({
    employeeId: empObjId,
    status: "PRESENT",
  }).lean();

  const totalAttendanceCredit = attendanceRecords.reduce((sum: number, rec: any) => {
    const credit = rec.attendanceCredit !== undefined ? rec.attendanceCredit : (rec.dayType === "HALF_DAY" ? 0.5 : 1.0);
    return sum + credit;
  }, 0);

  const earned = calculateEarnedSalary(period.monthlySalary, totalAttendanceCredit, 30);
  const remaining = Math.max(0, earned - period.creditedAmount);

  let status: "PENDING" | "PARTIAL" | "PAID" = "PENDING";
  if (period.creditedAmount >= earned && earned > 0) {
    status = "PAID";
  } else if (period.creditedAmount > 0) {
    status = "PARTIAL";
  }

  period.attendanceDays = totalAttendanceCredit;
  period.earnedAmount = earned;
  period.remainingAmount = remaining;
  period.status = status;
  await period.save();

  return period;
}

export async function recordSalaryPayment(
  employerId: string,
  employeeDbId: string,
  amount: number,
  transactionReference: string,
  note?: string,
  creditedAt?: string | Date
) {
  await connectToDatabase();

  const employerObjId = new mongoose.Types.ObjectId(employerId);
  const empObjId = new mongoose.Types.ObjectId(employeeDbId);

  const employee = await Employee.findOne({ _id: empObjId, employerId: employerObjId });
  if (!employee) {
    throw new Error("Employee not found or does not belong to this employer.");
  }

  const period = await getCurrentSalaryPeriod(employeeDbId);

  const payoutDate = creditedAt ? new Date(creditedAt) : new Date();

  // Record payment
  const payment = await SalaryPayment.create({
    employeeId: empObjId,
    employerId: employerObjId,
    salaryPeriodId: period._id,
    amount: Number(amount),
    creditedAt: payoutDate,
    transactionReference: transactionReference.trim(),
    note: note ? note.trim() : "",
  });

  // Safely update credited amount and remaining amount
  period.creditedAmount = Math.round((period.creditedAmount + Number(amount)) * 100) / 100;
  period.remainingAmount = Math.max(0, Math.round((period.earnedAmount - period.creditedAmount) * 100) / 100);

  if (period.creditedAmount >= period.earnedAmount && period.earnedAmount > 0) {
    period.status = "PAID";
  } else if (period.creditedAmount > 0) {
    period.status = "PARTIAL";
  } else {
    period.status = "PENDING";
  }

  await period.save();

  return { payment, period };
}

export async function getEmployerSalaryOverview(employerId: string) {
  await connectToDatabase();

  const employerObjId = new mongoose.Types.ObjectId(employerId);
  const employees = await Employee.find({ employerId: employerObjId })
    .populate("userId", "name")
    .populate("officeId", "name")
    .lean();

  const now = new Date();
  const currentDay = now.getDate();
  const monthName = now.toLocaleString("default", { month: "short" });
  const periodLabel = `1 ${monthName} - ${new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()} ${monthName}`;

  const salaryList = await Promise.all(
    employees.map(async (emp: any) => {
      const period = await recalculatePeriod(emp._id.toString());
      const payments = await SalaryPayment.find({
        salaryPeriodId: period._id,
      })
        .sort({ creditedAt: -1 })
        .lean();

      const attendanceRecords = await Attendance.find({
        employeeId: emp._id,
        status: "PRESENT",
      }).lean();

      const fullDays = attendanceRecords.filter((r: any) => r.dayType !== "HALF_DAY").length;
      const halfDays = attendanceRecords.filter((r: any) => r.dayType === "HALF_DAY").length;

      // Rule: Salary is pending if not paid. If not credited within 1st-5th of the month, flag as overdue.
      const isOverdue = period.status !== "PAID" && currentDay > 5;
      const dueStatusText =
        period.status === "PAID"
          ? "PAID"
          : period.status === "PARTIAL"
          ? "PARTIAL"
          : isOverdue
          ? "OVERDUE (Past 5th)"
          : "PENDING (Due 1st-5th)";

      return {
        employeeDbId: emp._id.toString(),
        employeeId: emp.employeeId,
        employeeName: emp.userId?.name || "Employee",
        officeName: emp.officeId?.name || "Office",
        monthlySalary: emp.monthlySalary,
        attendanceDays: period.attendanceDays,
        fullDays,
        halfDays,
        earnedAmount: period.earnedAmount,
        creditedAmount: period.creditedAmount,
        remainingAmount: period.remainingAmount,
        status: period.status,
        isOverdue,
        dueStatusText,
        paymentHistory: payments.map((p: any) => ({
          id: p._id.toString(),
          amount: p.amount,
          creditedAt: p.creditedAt,
          transactionReference: p.transactionReference,
          note: p.note,
        })),
      };
    })
  );

  return { salaryList, periodLabel };
}
