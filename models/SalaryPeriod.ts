import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISalaryPeriod extends Document {
  _id: mongoose.Types.ObjectId;
  employeeId: mongoose.Types.ObjectId;
  employerId: mongoose.Types.ObjectId;
  startDate: Date;
  endDate: Date;
  monthlySalary: number;
  eligibleDays: number;
  attendanceDays: number;
  earnedAmount: number;
  creditedAmount: number;
  remainingAmount: number;
  status: "PENDING" | "PARTIAL" | "PAID";
  createdAt: Date;
  updatedAt: Date;
}

const SalaryPeriodSchema: Schema<ISalaryPeriod> = new Schema(
  {
    employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true, index: true },
    employerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    monthlySalary: { type: Number, required: true },
    eligibleDays: { type: Number, default: 30 },
    attendanceDays: { type: Number, default: 0 },
    earnedAmount: { type: Number, default: 0 },
    creditedAmount: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: 0 },
    status: { type: String, enum: ["PENDING", "PARTIAL", "PAID"], default: "PENDING" },
  },
  { timestamps: true }
);

export const SalaryPeriod: Model<ISalaryPeriod> =
  mongoose.models.SalaryPeriod || mongoose.model<ISalaryPeriod>("SalaryPeriod", SalaryPeriodSchema);
