import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  createEmployee,
  getEmployeesByEmployer,
  toggleEmployeeStatus,
} from "@/services/employeeService";
import { validateCreateEmployeePayload } from "@/validations/employee";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const employees = await getEmployeesByEmployer(session.userId);
    return NextResponse.json({ employees });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validation = validateCreateEmployeePayload(body);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const result = await createEmployee(session.userId, body);
    return NextResponse.json({ message: "Employee created successfully", ...result }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { employeeId, status } = body;
    if (!employeeId || !status || (status !== "ACTIVE" && status !== "INACTIVE")) {
      return NextResponse.json({ error: "Employee ID and valid status are required" }, { status: 400 });
    }

    const updated = await toggleEmployeeStatus(session.userId, employeeId, status);
    return NextResponse.json({ message: `Employee status updated to ${status}`, employee: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
