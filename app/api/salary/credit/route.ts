import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { recordSalaryPayment } from "@/services/salaryService";
import { validateSalaryCreditPayload } from "@/validations/salary";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validation = validateSalaryCreditPayload(body);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const result = await recordSalaryPayment(
      session.userId,
      body.employeeDbId,
      body.amount,
      body.transactionReference,
      body.note,
      body.creditedAt
    );

    return NextResponse.json({
      message: `Salary payment of ₹${body.amount} recorded successfully!`,
      ...result,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
