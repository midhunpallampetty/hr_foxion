import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Employee } from "@/models/Employee";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const user = await User.findById(session.userId).lean();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let employeeInfo = null;
    if (user.role === "EMPLOYEE") {
      const emp = await Employee.findOne({ userId: user._id })
        .populate("officeId", "name address radiusMeters")
        .lean();

      if (emp) {
        employeeInfo = {
          employeeDbId: emp._id.toString(),
          employeeId: emp.employeeId,
          phone: emp.phone,
          office: emp.officeId,
          monthlySalary: emp.monthlySalary,
        };
      }
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role === "EMPLOYER" || (user.role as any) === "ADMIN" ? "ADMIN" : "EMPLOYEE",
        ...employeeInfo,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
