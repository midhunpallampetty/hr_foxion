import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Employee } from "@/models/Employee";
import { Office } from "@/models/Office";
import { Attendance } from "@/models/Attendance";
import { hashPassword, generate6DigitPin } from "@/lib/auth";
import mongoose from "mongoose";

export async function createEmployee(
  employerId: string,
  data: {
    name: string;
    employeeId: string;
    phone?: string;
    officeId: string;
    monthlySalary: number;
    joiningDate?: string;
    customPin?: string;
  }
) {
  await connectToDatabase();

  const employerObjId = new mongoose.Types.ObjectId(employerId);
  const officeObjId = new mongoose.Types.ObjectId(data.officeId);

  // 1. Verify office belongs to employer
  const office = await Office.findOne({ _id: officeObjId, employerId: employerObjId });
  if (!office) {
    throw new Error("Invalid office location selected or office does not belong to this employer.");
  }

  // 2. Check if employeeId is unique for this employer
  const existingEmp = await Employee.findOne({
    employerId: employerObjId,
    employeeId: data.employeeId.toUpperCase().trim(),
  });

  if (existingEmp) {
    throw new Error(`Employee ID '${data.employeeId}' already exists in your company.`);
  }

  // 3. Generate PIN & Hash
  const pinInput = data.customPin || (data as any).pin;
  const rawPin = pinInput && String(pinInput).trim().length === 6 ? String(pinInput).trim() : generate6DigitPin();
  const hashedPin = await hashPassword(rawPin);
  const defaultUserPassword = await hashPassword("EmpPass123!");

  // 4. Create User document
  const user = await User.create({
    name: data.name,
    email: `${data.employeeId.toLowerCase()}_${Date.now()}@company.local`,
    passwordHash: defaultUserPassword,
    role: "EMPLOYEE",
  });

  // 5. Create Employee document
  const employee = await Employee.create({
    userId: user._id,
    employerId: employerObjId,
    employeeId: data.employeeId.toUpperCase().trim(),
    phone: data.phone || "",
    officeId: officeObjId,
    monthlySalary: Number(data.monthlySalary),
    joiningDate: data.joiningDate ? new Date(data.joiningDate) : new Date(),
    status: "ACTIVE",
    numericPin: hashedPin,
  });

  return {
    employee: {
      id: employee._id.toString(),
      name: user.name,
      employeeId: employee.employeeId,
      monthlySalary: employee.monthlySalary,
    },
    generatedPin: rawPin,
  };
}

export async function getEmployeesByEmployer(employerId: string) {
  await connectToDatabase();

  const employerObjId = new mongoose.Types.ObjectId(employerId);
  const employees = await Employee.find({ employerId: employerObjId })
    .populate("userId", "name email")
    .populate("officeId", "name")
    .sort({ createdAt: -1 })
    .lean();

  const todayStr = new Date().toISOString().split("T")[0];

  const formattedEmployees = await Promise.all(
    employees.map(async (emp: any) => {
      const todayRecord: any = await Attendance.findOne({
        employeeId: emp._id,
        date: todayStr,
        status: "PRESENT",
      }).lean();

      return {
        id: emp._id.toString(),
        userId: emp.userId?._id?.toString() || "",
        name: emp.userId?.name || "Employee",
        email: emp.userId?.email || "",
        employeeId: emp.employeeId,
        phone: emp.phone || "",
        officeId: emp.officeId?._id?.toString() || "",
        officeName: emp.officeId?.name || "Unassigned",
        monthlySalary: emp.monthlySalary,
        joiningDate: emp.joiningDate,
        status: emp.status,
        presentToday: !!todayRecord,
        latestCheckIn: todayRecord ? todayRecord.timestamp : null,
      };
    })
  );

  return formattedEmployees;
}

export async function toggleEmployeeStatus(employerId: string, employeeDbId: string, status: "ACTIVE" | "INACTIVE") {
  await connectToDatabase();

  const emp = await Employee.findOneAndUpdate(
    { _id: new mongoose.Types.ObjectId(employeeDbId), employerId: new mongoose.Types.ObjectId(employerId) },
    { status },
    { new: true }
  );

  if (!emp) throw new Error("Employee not found");
  return emp;
}

export async function resetEmployeePin(employerId: string, employeeDbId: string) {
  await connectToDatabase();

  const newPin = generate6DigitPin();
  const hashedPin = await hashPassword(newPin);

  const emp = await Employee.findOneAndUpdate(
    { _id: new mongoose.Types.ObjectId(employeeDbId), employerId: new mongoose.Types.ObjectId(employerId) },
    { numericPin: hashedPin },
    { new: true }
  );

  if (!emp) throw new Error("Employee not found");
  return { newPin };
}
