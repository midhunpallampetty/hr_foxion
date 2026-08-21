import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAttendance extends Document {
  _id: mongoose.Types.ObjectId;
  employeeId: mongoose.Types.ObjectId;
  employerId: mongoose.Types.ObjectId;
  officeId: mongoose.Types.ObjectId;
  date: string; // YYYY-MM-DD
  timestamp: Date;
  latitude: number;
  longitude: number;
  accuracy: number;
  distanceFromOffice: number;
  status: "PRESENT" | "REJECTED";
  createdAt: Date;
}

const AttendanceSchema: Schema<IAttendance> = new Schema(
  {
    employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true, index: true },
    employerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    officeId: { type: Schema.Types.ObjectId, ref: "Office", required: true, index: true },
    date: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    accuracy: { type: Number, required: true },
    distanceFromOffice: { type: Number, required: true },
    status: { type: String, enum: ["PRESENT", "REJECTED"], default: "PRESENT" },
  },
  { timestamps: true }
);

// Compound unique index to prevent duplicate daily attendance per employee
AttendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

export const Attendance: Model<IAttendance> =
  mongoose.models.Attendance || mongoose.model<IAttendance>("Attendance", AttendanceSchema);
