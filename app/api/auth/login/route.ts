import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Employee } from "@/models/Employee";
import { verifyPassword, setAuthCookie, JWTPayload } from "@/lib/auth";
import { validateLoginPayload } from "@/validations/auth";
import { ensureSeedDataInitialized } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    await ensureSeedDataInitialized();

    const body = await req.json();
    const validation = validateLoginPayload(body);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { loginType, email, password, employeeId, numericPin } = body;

    if (loginType === "EMPLOYER") {
      const user = await User.findOne({ email: email.toLowerCase().trim() });
      if (!user || user.role !== "EMPLOYER") {
        return NextResponse.json({ error: "Invalid employer credentials." }, { status: 401 });
      }

      const isMatch = await verifyPassword(password, user.passwordHash);
      if (!isMatch) {
        return NextResponse.json({ error: "Invalid password." }, { status: 401 });
      }

      const tokenPayload: JWTPayload = {
        userId: user._id.toString(),
        name: user.name,
        email: user.email,
        role: "ADMIN",
      };

      await setAuthCookie(tokenPayload);
      return NextResponse.json({ message: "Employer login successful", redirect: "/dashboard" });
    } else {
      // EMPLOYEE LOGIN
      const employee = await Employee.findOne({
        employeeId: employeeId.toUpperCase().trim(),
      }).populate("userId");

      if (!employee || !employee.userId) {
        return NextResponse.json({ error: "Employee ID not found." }, { status: 404 });
      }

      if (employee.status !== "ACTIVE") {
        return NextResponse.json({ error: "Your account is inactive. Please contact employer." }, { status: 403 });
      }

      const isMatch = await verifyPassword(numericPin, employee.numericPin);
      if (!isMatch) {
        return NextResponse.json({ error: "Invalid 6-digit numeric PIN." }, { status: 401 });
      }

      const userDoc: any = employee.userId;

      const tokenPayload: JWTPayload = {
        userId: userDoc._id.toString(),
        name: userDoc.name,
        email: userDoc.email,
        role: "EMPLOYEE",
        employeeId: employee.employeeId,
      };

      await setAuthCookie(tokenPayload);
      return NextResponse.json({ message: "Employee login successful", redirect: "/employee-dashboard" });
    }
  } catch (error: any) {
    console.error("Login API Error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
