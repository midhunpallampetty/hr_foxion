import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISalaryPayment extends Document {
  _id: mongoose.Types.ObjectId;
  employeeId: mongoose.Types.ObjectId;
  employerId: mongoose.Types.ObjectId;
  salaryPeriodId: mongoose.Types.ObjectId;
  amount: number;
  creditedAt: Date;
  transactionReference: string;
  note?: string;
  createdAt: Date;
}

const SalaryPaymentSchema: Schema<ISalaryPayment> = new Schema(
  {
    employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true, index: true },
    employerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    salaryPeriodId: { type: Schema.Types.ObjectId, ref: "SalaryPeriod", required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    creditedAt: { type: Date, default: Date.now },
    transactionReference: { type: String, required: true, trim: true },
    note: { type: String, trim: true },
  },
  { timestamps: true }
);

export const SalaryPayment: Model<ISalaryPayment> =
  mongoose.models.SalaryPayment || mongoose.model<ISalaryPayment>("SalaryPayment", SalaryPaymentSchema);
