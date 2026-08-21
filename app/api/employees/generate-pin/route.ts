import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { resetEmployeePin } from "@/services/employeeService";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { employeeDbId } = body;
    if (!employeeDbId) {
      return NextResponse.json({ error: "Employee database ID required" }, { status: 400 });
    }

    const result = await resetEmployeePin(session.userId, employeeDbId);
    return NextResponse.json({ message: "PIN reset successfully", ...result });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
