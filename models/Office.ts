import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOffice extends Document {
  _id: mongoose.Types.ObjectId;
  employerId: mongoose.Types.ObjectId;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  location: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  createdAt: Date;
  updatedAt: Date;
}

const OfficeSchema: Schema<IOffice> = new Schema(
  {
    employerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    radiusMeters: { type: Number, default: 20 },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true }, // [longitude, latitude]
    },
  },
  { timestamps: true }
);

OfficeSchema.index({ location: "2dsphere" });

export const Office: Model<IOffice> =
  mongoose.models.Office || mongoose.model<IOffice>("Office", OfficeSchema);
