import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { markAttendance } from "@/services/attendanceService";
import { validateAttendancePayload } from "@/validations/attendance";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "EMPLOYEE") {
      return NextResponse.json({ error: "Unauthorized. Employee access required." }, { status: 401 });
    }

    const body = await req.json();
    const validation = validateAttendancePayload(body);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const result = await markAttendance(
      session.userId,
      body.latitude,
      body.longitude,
      body.accuracy,
      body.action || "checkin"
    );

    return NextResponse.json({
      message: `Attendance marked successfully at ${result.officeName}!`,
      ...result,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
