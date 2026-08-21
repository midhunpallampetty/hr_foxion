import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEmployee extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  employerId: mongoose.Types.ObjectId;
  employeeId: string;
  phone: string;
  officeId: mongoose.Types.ObjectId;
  monthlySalary: number;
  joiningDate: Date;
  status: "ACTIVE" | "INACTIVE";
  numericPin: string;
  createdAt: Date;
  updatedAt: Date;
}

const EmployeeSchema: Schema<IEmployee> = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    employerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    employeeId: { type: String, required: true, uppercase: true, trim: true, index: true },
    phone: { type: String, default: "" },
    officeId: { type: Schema.Types.ObjectId, ref: "Office", required: true, index: true },
    monthlySalary: { type: Number, required: true, min: 0 },
    joiningDate: { type: Date, default: Date.now },
    status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" },
    numericPin: { type: String, required: true },
  },
  { timestamps: true }
);

// Employee ID unique within an employer
EmployeeSchema.index({ employerId: 1, employeeId: 1 }, { unique: true });

export const Employee: Model<IEmployee> =
  mongoose.models.Employee || mongoose.model<IEmployee>("Employee", EmployeeSchema);
