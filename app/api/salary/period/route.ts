import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Employee } from "@/models/Employee";
import { SalaryPayment } from "@/models/SalaryPayment";
import { getEmployerSalaryOverview, recalculatePeriod } from "@/services/salaryService";
import mongoose from "mongoose";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role === "ADMIN") {
      const overview = await getEmployerSalaryOverview(session.userId);
      return NextResponse.json(overview);
    } else {
      // Employee salary breakdown
      await connectToDatabase();
      const userObjId = new mongoose.Types.ObjectId(session.userId);

      const employee = await Employee.findOne({ userId: userObjId });
      if (!employee) {
        return NextResponse.json({ error: "Employee profile not found" }, { status: 404 });
      }

      const period = await recalculatePeriod(employee._id.toString());
      const payments = await SalaryPayment.find({ salaryPeriodId: period._id })
        .sort({ creditedAt: -1 })
        .lean();

      const now = new Date();
      const currentDay = now.getDate();
      const isOverdue = period.status !== "PAID" && currentDay > 5;
      const dueStatusText =
        period.status === "PAID"
          ? "PAID"
          : period.status === "PARTIAL"
          ? "PARTIAL"
          : isOverdue
          ? "OVERDUE (Past 5th)"
          : "PENDING (Due 1st-5th)";

      return NextResponse.json({
        monthlySalary: employee.monthlySalary,
        currentPeriod: {
          id: period._id.toString(),
          monthlySalary: period.monthlySalary,
          dailySalary: Math.round((period.monthlySalary / 30) * 100) / 100,
          attendanceDays: period.attendanceDays,
          earnedAmount: period.earnedAmount,
          creditedAmount: period.creditedAmount,
          remainingAmount: period.remainingAmount,
          status: period.status,
          isOverdue,
          dueStatusText,
        },
        payments: payments.map((p: any) => ({
          id: p._id.toString(),
          amount: p.amount,
          creditedAt: p.creditedAt,
          transactionReference: p.transactionReference,
          note: p.note,
        })),
      });
    }
  } catch (error: any) {
    console.error("GET /api/salary/period Error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
